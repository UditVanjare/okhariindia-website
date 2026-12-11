import express from 'express';
import { checkout, verifyPayment, getMyOrders, getOrderById } from '../controllers/orderController.js';
import { requireAuth, optionalAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { checkoutSchema, verifyPaymentSchema } from '../validators/orderValidator.js';

const router = express.Router();

router.post('/checkout', optionalAuth, validate(checkoutSchema), checkout);
router.post('/verify', validate(verifyPaymentSchema), verifyPayment);
router.get('/mine', requireAuth, getMyOrders);
router.get('/:id', optionalAuth, getOrderById);

export default router;

