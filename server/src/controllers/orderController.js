import { Order } from '../models/Order.js';
import {
  createOrder,
  initiateOrderPaymentRetry,
  cancelUnpaidOrder,
  requestOrderCancellation,
} from '../services/orderService.js';
import { verifyRazorpaySignature } from '../services/paymentService.js';
import { sendOrderConfirmationEmail } from '../services/emailService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const checkout = asyncHandler(async (req, res) => {
  const { items, customer, shippingAddress, paymentMethod } = req.body;
  const userId = req.user?._id || null;

  const result = await createOrder({
    items,
    customer,
    shippingAddress,
    paymentMethod,
    userId,
  });

  if (paymentMethod === 'cod') {
    sendOrderConfirmationEmail(result.order);
  }

  res.status(201).json({
    success: true,
    data: result,
  });
});

export const verifyPayment = asyncHandler(async (req, res, next) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  if (order.payment.status === 'paid') {
    return res.status(200).json({
      success: true,
      data: order,
      message: 'Order already marked as paid.',
    });
  }

  const isValid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  if (!isValid) {
    order.payment.status = 'failed';
    await order.save();
    return next(new AppError('Payment signature verification failed.', 400));
  }

  order.payment.status = 'paid';
  order.payment.razorpayOrderId = razorpayOrderId || order.payment.razorpayOrderId;
  order.payment.razorpayPaymentId = razorpayPaymentId;
  order.payment.paidAt = new Date();
  order.status = 'placed';
  order.statusHistory.push({
    status: 'placed',
    at: new Date(),
    by: 'payment_verified',
  });

  await order.save();
  sendOrderConfirmationEmail(order);

  res.status(200).json({
    success: true,
    data: order,
    message: 'Payment verified and order confirmed successfully.',
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: orders,
  });
});

export const getOrderById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  let query = {};
  if (id.startsWith('OKH-')) {
    query.orderNumber = id;
  } else if (id.match(/^[0-9a-fA-F]{24}$/)) {
    query._id = id;
  } else {
    return next(new AppError('Invalid order identifier', 400));
  }

  const order = await Order.findOne(query).lean();
  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  // Authorization check: if order has a user, only that user or an admin can view
  if (order.user && req.user) {
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Unauthorized to view this order', 403));
    }
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

export const retryPayment = asyncHandler(async (req, res) => {
  const result = await initiateOrderPaymentRetry({
    orderId: req.params.id,
    userId: req.user._id,
    isAdmin: req.user?.role === 'admin',
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const cancelDirectOrder = asyncHandler(async (req, res) => {
  const order = await cancelUnpaidOrder({
    orderId: req.params.id,
    userId: req.user._id,
    isAdmin: req.user?.role === 'admin',
  });

  res.status(200).json({
    success: true,
    data: order,
    message: 'Order cancelled and reserved stock released.',
  });
});

export const applyForCancellation = asyncHandler(async (req, res) => {
  const order = await requestOrderCancellation({
    orderId: req.params.id,
    userId: req.user._id,
    reason: req.body.reason,
    isAdmin: req.user?.role === 'admin',
  });

  res.status(200).json({
    success: true,
    data: order,
    message: 'Cancellation request submitted for admin review.',
  });
});

