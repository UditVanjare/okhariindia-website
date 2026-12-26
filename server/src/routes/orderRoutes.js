import express from 'express';
import {
  checkout,
  verifyPayment,
  getMyOrders,
  getOrderById,
  retryPayment,
  cancelDirectOrder,
  applyForCancellation,
} from '../controllers/orderController.js';
import { requireAuth, optionalAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  checkoutSchema,
  verifyPaymentSchema,
  cancelRequestSchema,
} from '../validators/orderValidator.js';

const router = express.Router();

router.post('/checkout', optionalAuth, validate(checkoutSchema), checkout);
router.post('/verify', validate(verifyPaymentSchema), verifyPayment);
router.get('/mine', requireAuth, getMyOrders);
router.post('/:id/retry-payment', requireAuth, retryPayment);
router.post('/:id/cancel', requireAuth, cancelDirectOrder);
router.post('/:id/cancel-request', requireAuth, validate(cancelRequestSchema), applyForCancellation);
router.get('/:id', optionalAuth, getOrderById);

export default router;

