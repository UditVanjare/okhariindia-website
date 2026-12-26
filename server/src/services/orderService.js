import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { generateOrderNumber } from '../utils/orderNumber.js';
import { AppError } from '../utils/AppError.js';
import { createGatewayOrder } from './paymentService.js';

export const createOrder = async ({ items, customer, shippingAddress, paymentMethod, userId = null }) => {
  // 1. Fetch site settings for delivery and threshold rules
  let settings = await SiteSettings.findOne();
  if (!settings) {
    settings = {
      freeShippingEnabled: true,
      freeShippingThreshold: 99900, // ₹999
      deliveryCharge: 4000, // ₹40
      codEnabled: true,
      codFee: 0,
    };
  }

  if (paymentMethod === 'cod' && !settings.codEnabled) {
    throw new AppError('Cash on Delivery is currently disabled.', 400);
  }

  // 2. Load products and recalculate prices from DB
  const itemSnapshots = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || product.status !== 'published') {
      throw new AppError(`Product not available or out of stock: ${item.productId}`, 404);
    }

    const variant = product.variants.find((v) => v.sku === item.sku && v.isActive);
    if (!variant) {
      throw new AppError(`Variant ${item.sku} not found for product ${product.name}`, 404);
    }

    if (variant.stock < item.qty) {
      throw new AppError(`Insufficient stock for ${product.name} (${variant.label}). Available: ${variant.stock}`, 409);
    }

    const itemPrice = variant.price; // in paise
    subtotal += itemPrice * item.qty;

    itemSnapshots.push({
      product: product._id,
      sku: variant.sku,
      name: product.name,
      variantLabel: variant.label,
      image: product.images[0]?.url || '',
      price: itemPrice,
      qty: item.qty,
    });
  }

  // 3. Compute delivery charge and total in paise
  const isFreeDelivery = settings.freeShippingEnabled !== false && subtotal >= (settings.freeShippingThreshold || 99900);
  const deliveryCharge = isFreeDelivery ? 0 : (settings.deliveryCharge ?? 4000);
  const codFee = paymentMethod === 'cod' ? (settings.codFee || 0) : 0;
  const discount = 0;
  const total = subtotal + deliveryCharge + codFee - discount;

  // 4. Atomic stock decrement
  // Check if transactions are supported (replica set)
  let session = null;
  let useTxn = false;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
    useTxn = true;
  } catch (err) {
    session = null;
    useTxn = false;
  }

  try {
    for (const item of items) {
      const query = {
        _id: item.productId,
        variants: {
          $elemMatch: { sku: item.sku, stock: { $gte: item.qty } },
        },
      };
      const update = {
        $inc: { 'variants.$.stock': -item.qty },
      };

      const res = useTxn
        ? await Product.updateOne(query, update, { session })
        : await Product.updateOne(query, update);

      if (res.modifiedCount === 0) {
        throw new AppError(`Could not reserve stock for item SKU: ${item.sku}`, 409);
      }
    }

    // 5. Generate order number
    const orderNumber = await generateOrderNumber();

    const orderData = {
      orderNumber,
      user: userId,
      customer,
      items: itemSnapshots,
      shippingAddress,
      subtotal,
      deliveryCharge,
      codFee,
      discount,
      total,
      payment: {
        method: paymentMethod,
        status: 'pending',
        razorpayOrderId: '',
        razorpayPaymentId: '',
      },
      status: paymentMethod === 'cod' ? 'placed' : 'pending_payment',
      statusHistory: [
        {
          status: paymentMethod === 'cod' ? 'placed' : 'pending_payment',
          at: new Date(),
          by: customer.email,
        },
      ],
    };

    let razorpayOrder = null;
    if (paymentMethod === 'razorpay') {
      razorpayOrder = await createGatewayOrder({
        amount: total,
        currency: 'INR',
        receipt: orderNumber,
      });
      orderData.payment.razorpayOrderId = razorpayOrder.id;
    }

    const createdOrder = useTxn
      ? (await Order.create([orderData], { session }))[0]
      : await Order.create(orderData);

    if (useTxn && session) {
      await session.commitTransaction();
      session.endSession();
    }

    return {
      order: createdOrder,
      razorpayOrder,
    };
  } catch (error) {
    if (useTxn && session) {
      await session.abortTransaction();
      session.endSession();
    }
    throw error;
  }
};

export const restoreOrderStock = async (order, session = null) => {
  if (!order?.items?.length) return;
  for (const item of order.items) {
    const query = {
      _id: item.product,
      'variants.sku': item.sku,
    };
    const update = {
      $inc: { 'variants.$.stock': item.qty },
    };
    if (session) {
      await Product.updateOne(query, update, { session });
    } else {
      await Product.updateOne(query, update);
    }
  }
};

const findOwnedOrder = async ({ orderId, userId, isAdmin = false }) => {
  let query = {};
  if (orderId.startsWith('OKH-')) {
    query.orderNumber = orderId;
  } else if (orderId.match(/^[0-9a-fA-F]{24}$/)) {
    query._id = orderId;
  } else {
    throw new AppError('Invalid order identifier', 400);
  }

  const order = await Order.findOne(query);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (!isAdmin) {
    if (!order.user || order.user.toString() !== userId.toString()) {
      throw new AppError('Unauthorized to modify this order', 403);
    }
  }

  return order;
};

export const initiateOrderPaymentRetry = async ({ orderId, userId, isAdmin = false }) => {
  const order = await findOwnedOrder({ orderId, userId, isAdmin });

  if (order.payment?.method === 'cod') {
    throw new AppError('Cash on Delivery orders are paid on delivery.', 400);
  }
  if (order.payment?.status === 'paid') {
    throw new AppError('Payment for this order is already completed.', 400);
  }
  if (['cancelled', 'refunded', 'delivered'].includes(order.status)) {
    throw new AppError(`Cannot complete payment for a ${order.status} order.`, 400);
  }

  const razorpayOrder = await createGatewayOrder({
    amount: order.total,
    currency: 'INR',
    receipt: order.orderNumber,
  });

  order.payment.razorpayOrderId = razorpayOrder.id;
  await order.save();

  return { order, razorpayOrder };
};

export const cancelUnpaidOrder = async ({ orderId, userId, isAdmin = false }) => {
  const order = await findOwnedOrder({ orderId, userId, isAdmin });

  if (order.payment?.method === 'cod') {
    throw new AppError('COD orders cannot be cancelled directly. Please apply for cancellation.', 400);
  }
  if (order.payment?.status === 'paid') {
    throw new AppError('Paid orders require an admin review. Please apply for cancellation.', 400);
  }
  if (order.status !== 'pending_payment') {
    throw new AppError('Direct cancellation is only allowed while payment is pending.', 400);
  }

  order.status = 'cancelled';
  order.cancelledAt = new Date();
  order.cancelReason = 'Cancelled directly by customer while payment pending';
  order.statusHistory.push({
    status: 'cancelled',
    at: new Date(),
    by: order.customer?.email || 'customer',
  });

  await restoreOrderStock(order);
  await order.save();

  return order;
};

export const requestOrderCancellation = async ({ orderId, userId, reason, isAdmin = false }) => {
  const order = await findOwnedOrder({ orderId, userId, isAdmin });

  if (
    order.status === 'pending_payment' &&
    order.payment?.method !== 'cod' &&
    order.payment?.status !== 'paid'
  ) {
    throw new AppError('Orders with pending online payment can be cancelled directly.', 400);
  }
  if (['cancelled', 'refunded', 'delivered'].includes(order.status)) {
    throw new AppError(`Cancellation cannot be requested for a ${order.status} order.`, 400);
  }
  if (order.cancellationRequest?.status === 'pending') {
    throw new AppError('A cancellation request is already pending for this order.', 400);
  }

  order.cancellationRequest = {
    status: 'pending',
    reason: reason.trim(),
    requestedAt: new Date(),
    adminResponse: '',
  };
  order.statusHistory.push({
    status: 'cancellation_requested',
    at: new Date(),
    by: order.customer?.email || 'customer',
  });

  await order.save();
  return order;
};

