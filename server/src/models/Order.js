import mongoose from 'mongoose';

const orderItemSnapshotSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  sku: { type: String, required: true },
  name: { type: String, required: true },
  variantLabel: { type: String, required: true },
  image: { type: String, default: '' },
  price: { type: Number, required: true }, // in paise
  qty: { type: Number, required: true, min: 1 },
});

const shippingAddressSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  line1: { type: String, required: true },
  line2: { type: String, default: '' },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    items: [orderItemSnapshotSchema],
    shippingAddress: shippingAddressSchema,
    subtotal: { type: Number, required: true }, // in paise
    deliveryCharge: { type: Number, default: 0 }, // in paise
    codFee: { type: Number, default: 0 }, // in paise
    discount: { type: Number, default: 0 }, // in paise
    total: { type: Number, required: true }, // in paise
    payment: {
      method: {
        type: String,
        enum: ['razorpay', 'cod'],
        required: true,
      },
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending',
      },
      razorpayOrderId: { type: String, default: '' },
      razorpayPaymentId: { type: String, default: '' },
      paidAt: { type: Date },
    },
    status: {
      type: String,
      enum: ['pending_payment', 'placed', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded'],
      default: 'placed',
    },
    tracking: {
      courier: { type: String, default: '' },
      number: { type: String, default: '' },
      url: { type: String, default: '' },
    },
    adminNotes: { type: String, default: '' },
    cancelledAt: { type: Date },
    cancelReason: { type: String, default: '' },
    cancellationRequest: {
      status: {
        type: String,
        enum: ['none', 'pending', 'approved', 'rejected'],
        default: 'none',
      },
      reason: { type: String, default: '' },
      requestedAt: { type: Date },
      reviewedAt: { type: Date },
      adminResponse: { type: String, default: '' },
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        at: { type: Date, default: Date.now },
        by: { type: String, default: 'system' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'payment.razorpayOrderId': 1 });

export const Order = mongoose.model('Order', orderSchema);
