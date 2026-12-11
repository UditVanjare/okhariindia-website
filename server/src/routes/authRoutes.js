import express from 'express';
import { register, login, logout, getMe, addAddress, deleteAddress } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { registerSchema, loginSchema, addressSchema } from '../validators/authValidator.js';

const router = express.Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.post('/addresses', requireAuth, validate(addressSchema), addAddress);
router.delete('/addresses/:addressId', requireAuth, deleteAddress);

export default router;

