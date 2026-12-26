import { z } from 'zod';

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Product ID is required'),
        sku: z.string().min(1, 'Variant SKU is required'),
        qty: z.number().int().positive('Quantity must be at least 1'),
      })
    )
    .min(1, 'Cart cannot be empty'),
  customer: z.object({
    name: z.string().min(2, 'Customer name is required'),
    email: z.string().email('Valid email is required'),
    phone: z.string().min(10, 'Valid phone number is required'),
  }),
  shippingAddress: z.object({
    name: z.string().min(2, 'Recipient name is required'),
    phone: z.string().min(10, 'Contact phone is required'),
    line1: z.string().min(3, 'Address line 1 is required'),
    line2: z.string().optional().default(''),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    pincode: z.string().min(6, 'Valid 6-digit PIN code is required'),
  }),
  paymentMethod: z.enum(['razorpay', 'cod']),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
  razorpayOrderId: z.string().min(1, 'Razorpay order ID is required'),
  razorpayPaymentId: z.string().min(1, 'Razorpay payment ID is required'),
  razorpaySignature: z.string().min(1, 'Razorpay signature is required'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending_payment', 'placed', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded']),
  adminNotes: z.string().optional(),
});

export const updateTrackingSchema = z.object({
  courier: z.string().min(1, 'Courier name is required'),
  number: z.string().min(1, 'Tracking number is required'),
  url: z.string().optional(),
});

export const cancelRequestSchema = z.object({
  reason: z.string().trim().min(3, 'Please provide a cancellation reason').max(500),
});

export const reviewCancellationSchema = z.object({
  action: z.enum(['approve', 'reject']),
  adminResponse: z.string().trim().max(500).optional().default(''),
});

