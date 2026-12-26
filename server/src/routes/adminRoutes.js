import express from 'express';
import {
  getDashboardStats,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminOrders,
  updateOrderStatus,
  updateOrderTracking,
  reviewCancellationRequest,
  getAdminEnquiries,
  updateEnquiryStatus,
  updateSettings,
  uploadImage,
  uploadVideo,
} from '../controllers/adminController.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/requireAdmin.js';
import { upload, uploadVideoMiddleware } from '../middlewares/upload.js';
import { validate } from '../middlewares/validate.js';
import {
  updateOrderStatusSchema,
  updateTrackingSchema,
  reviewCancellationSchema,
} from '../validators/orderValidator.js';

const router = express.Router();

// Enforce auth & admin role on all routes
router.use(requireAuth, requireAdmin);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Products
router.get('/products', getAdminProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Categories
router.get('/categories', getAdminCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Orders
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), updateOrderStatus);
router.patch('/orders/:id/tracking', validate(updateTrackingSchema), updateOrderTracking);
router.patch('/orders/:id/cancel-review', validate(reviewCancellationSchema), reviewCancellationRequest);

// Enquiries
router.get('/enquiries', getAdminEnquiries);
router.patch('/enquiries/:id', updateEnquiryStatus);

// Settings
router.put('/settings', updateSettings);

// Uploads
router.post('/upload', upload.single('image'), uploadImage);
router.post('/upload-video', uploadVideoMiddleware.single('video'), uploadVideo);

export default router;

