import express from 'express';
import { register, login, googleAuth, getGoogleConfig, logout, getMe, addAddress, deleteAddress } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { registerSchema, loginSchema, googleAuthSchema, addressSchema } from '../validators/authValidator.js';

const router = express.Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/google-config', getGoogleConfig);
router.post('/google', validate(googleAuthSchema), googleAuth);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.post('/addresses', requireAuth, validate(addressSchema), addAddress);
router.delete('/addresses/:addressId', requireAuth, deleteAddress);

export default router;

