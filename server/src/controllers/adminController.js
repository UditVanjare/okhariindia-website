import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Order } from '../models/Order.js';
import { Enquiry } from '../models/Enquiry.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ENV } from '../config/env.js';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { restoreOrderStock } from '../services/orderService.js';

// --- Dashboard Stats ---
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    placedOrders,
    deliveredOrders,
    cancelledOrders,
    paidOrders,
    recentOrders,
    newEnquiriesCount,
    recentEnquiries,
    allProducts,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: 'placed' }),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: 'cancelled' }),
    Order.find({ 'payment.status': 'paid' }).select('total'),
    Order.find().sort({ createdAt: -1 }).limit(5).lean(),
    Enquiry.countDocuments({ status: 'new' }),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    Product.find().select('name variants category').populate('category', 'name').lean(),
  ]);

  const totalRevenuePaise = paidOrders.reduce((sum, order) => sum + (order.total || 0), 0);

  // Identify low-stock variants (stock <= 10)
  const lowStockItems = [];
  allProducts.forEach((product) => {
    product.variants?.forEach((v) => {
      if (v.stock <= 10 && v.isActive) {
        lowStockItems.push({
          productId: product._id,
          productName: product.name,
          categoryName: product.category?.name || 'General',
          variantLabel: v.label,
          sku: v.sku,
          stock: v.stock,
        });
      }
    });
  });

  res.status(200).json({
    success: true,
    data: {
      metrics: {
        totalRevenue: totalRevenuePaise,
        totalOrders,
        placedOrders,
        deliveredOrders,
        cancelledOrders,
        pendingEnquiries: newEnquiriesCount,
      },
      lowStockItems,
      recentOrders,
      recentEnquiries,
    },
  });
});

// --- Products CRUD ---
export const getAdminProducts = asyncHandler(async (req, res) => {
  const { category, q, status } = req.query;
  const query = {};

  if (category && category !== 'all') {
    query.category = category;
  }
  if (status && status !== 'all') {
    query.status = status;
  }
  if (q && q.trim()) {
    query.$or = [
      { name: { $regex: q.trim(), $options: 'i' } },
      { 'variants.sku': { $regex: q.trim(), $options: 'i' } },
    ];
  }

  const products = await Product.find(query)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: products,
  });
});

export const createProduct = asyncHandler(async (req, res, next) => {
  const existing = await Product.findOne({ slug: req.body.slug });
  if (existing) {
    return next(new AppError('A product with this slug already exists.', 409));
  }

  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

export const deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  // Check if product is referenced in orders; if so, archive rather than hard delete
  const hasOrders = await Order.exists({ 'items.product': product._id });
  if (hasOrders) {
    product.status = 'archived';
    await product.save();
    return res.status(200).json({
      success: true,
      message: 'Product is referenced in existing orders. Status changed to archived.',
    });
  }

  await Product.findByIdAndDelete(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Product deleted permanently.',
  });
});

// --- Categories CRUD ---
export const getAdminCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();

  const counts = await Product.aggregate([
    { $match: { category: { $ne: null } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const countMap = {};
  counts.forEach((c) => {
    countMap[c._id.toString()] = c.count;
  });

  const categoriesWithCounts = categories.map((cat) => ({
    ...cat,
    productCount: countMap[cat._id.toString()] || 0,
  }));

  res.status(200).json({
    success: true,
    data: categoriesWithCounts,
  });
});

export const createCategory = asyncHandler(async (req, res, next) => {
  if (!req.body.slug && req.body.name) {
    req.body.slug = req.body.name
      .toLowerCase()
      .replace(/&+/g, 'and')
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '') || `cat-${Date.now()}`;
  }

  const existing = await Category.findOne({ slug: req.body.slug });
  if (existing) {
    return next(new AppError('A category with this slug already exists.', 409));
  }

  const category = await Category.create(req.body);
  res.status(201).json({
    success: true,
    data: category,
  });
});

export const updateCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    return next(new AppError('Category not found', 404));
  }
  res.status(200).json({
    success: true,
    data: category,
  });
});

export const deleteCategory = asyncHandler(async (req, res, next) => {
  const count = await Product.countDocuments({ category: req.params.id });

  if (count > 0) {
    // Safely unassign products belonging to this category so inventory is preserved
    await Product.updateMany({ category: req.params.id }, { $set: { category: null } });
  }

  await Category.findByIdAndDelete(req.params.id);
  res.status(200).json({
    success: true,
    message: count > 0
      ? `Category deleted. ${count} product(s) marked as Unassigned.`
      : 'Category deleted.',
  });
});

// --- Orders Management ---
export const getAdminOrders = asyncHandler(async (req, res) => {
  const { status, q, cancellationStatus } = req.query;
  const query = {};

  if (status && status !== 'all') {
    query.status = status;
  }
  if (cancellationStatus && cancellationStatus !== 'all') {
    query['cancellationRequest.status'] = cancellationStatus;
  }
  if (q && q.trim()) {
    query.$or = [
      { orderNumber: { $regex: q.trim(), $options: 'i' } },
      { 'customer.name': { $regex: q.trim(), $options: 'i' } },
      { 'customer.email': { $regex: q.trim(), $options: 'i' } },
      { 'customer.phone': { $regex: q.trim(), $options: 'i' } },
    ];
  }

  const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
  res.status(200).json({
    success: true,
    data: orders,
  });
});

export const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status, adminNotes } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  const prevStatus = order.status;
  order.status = status;
  if (adminNotes !== undefined) {
    order.adminNotes = adminNotes;
  }

  if (status === 'cancelled' && prevStatus !== 'cancelled' && prevStatus !== 'refunded') {
    await restoreOrderStock(order);
    order.cancelledAt = new Date();
  }

  order.statusHistory.push({
    status,
    at: new Date(),
    by: req.user?.email || 'admin',
  });

  await order.save();
  res.status(200).json({
    success: true,
    data: order,
  });
});

export const reviewCancellationRequest = asyncHandler(async (req, res, next) => {
  const { action, adminResponse } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  if (order.cancellationRequest?.status !== 'pending') {
    return next(new AppError('No pending cancellation request found for this order.', 400));
  }

  const adminActor = req.user?.email || 'admin';
  order.cancellationRequest.reviewedAt = new Date();
  order.cancellationRequest.adminResponse = adminResponse || '';

  if (action === 'approve') {
    if (order.status !== 'cancelled' && order.status !== 'refunded') {
      await restoreOrderStock(order);
    }
    order.cancellationRequest.status = 'approved';
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelReason = order.cancellationRequest.reason || 'Cancellation approved by admin';
    order.statusHistory.push({
      status: 'cancelled',
      at: new Date(),
      by: adminActor,
    });
  } else {
    order.cancellationRequest.status = 'rejected';
    order.statusHistory.push({
      status: 'cancellation_rejected',
      at: new Date(),
      by: adminActor,
    });
  }

  await order.save();
  res.status(200).json({
    success: true,
    data: order,
    message: action === 'approve' ? 'Cancellation approved and order cancelled.' : 'Cancellation request declined.',
  });
});

export const updateOrderTracking = asyncHandler(async (req, res, next) => {
  const { courier, number, url } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  order.tracking = {
    courier,
    number,
    url: url || '',
  };

  if (order.status === 'placed' || order.status === 'packed') {
    order.status = 'shipped';
    order.statusHistory.push({
      status: 'shipped',
      at: new Date(),
      by: req.user?.email || 'admin',
    });
  }

  await order.save();
  res.status(200).json({
    success: true,
    data: order,
  });
});

// --- Enquiries Management ---
export const getAdminEnquiries = asyncHandler(async (req, res) => {
  const { type, status } = req.query;
  const query = {};

  if (type && type !== 'all') {
    query.type = type;
  }
  if (status && status !== 'all') {
    query.status = status;
  }

  const enquiries = await Enquiry.find(query).sort({ createdAt: -1 }).lean();
  res.status(200).json({
    success: true,
    data: enquiries,
  });
});

export const updateEnquiryStatus = asyncHandler(async (req, res, next) => {
  const { status, notes } = req.body;
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) {
    return next(new AppError('Enquiry not found', 404));
  }

  if (status) enquiry.status = status;
  if (notes !== undefined) enquiry.notes = notes;

  await enquiry.save();
  res.status(200).json({
    success: true,
    data: enquiry,
  });
});

// --- Site Settings ---
export const updateSettings = asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne();
  const payload = { ...req.body };
  if (Array.isArray(payload.homeProductSections)) {
    payload.homeSectionsInitialized = true;
    payload.homeProductSections = payload.homeProductSections.map((sec) => ({
      badge: sec.badge ?? '',
      title: (sec.title || 'Featured Products').trim(),
      hindiTitle: sec.hindiTitle ?? '',
      subtitle: sec.subtitle ?? '',
      linkTo: sec.linkTo ?? '',
      linkLabel: sec.linkLabel ?? '',
      isActive: sec.isActive !== false,
      productIds: (sec.productIds || [])
        .map((p) => (typeof p === 'object' && p !== null ? p._id : p))
        .filter(Boolean),
    }));
  }

  if (!settings) {
    settings = new SiteSettings(payload);
  } else {
    settings.set(payload);
    if (Array.isArray(payload.homeProductSections)) {
      settings.markModified('homeProductSections');
    }
  }

  await settings.save();
  const populated = await SiteSettings.findById(settings._id)
    .populate({
      path: 'homeProductSections.productIds',
      populate: { path: 'category', select: 'name slug' },
    })
    .lean();

  if (populated && Array.isArray(populated.homeProductSections)) {
    populated.homeProductSections = populated.homeProductSections.map((sec) => ({
      ...sec,
      productIds: (sec.productIds || []).filter((p) => p && typeof p === 'object' && p.status === 'published'),
    }));
  }

  res.status(200).json({
    success: true,
    data: populated || settings,
  });
});

// --- Upload Handler ---
const ALLOWED_IMAGE_SUBFOLDERS = new Set(['products', 'categories', 'banners', 'social']);

export const uploadImage = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please select a file to upload.', 400));
  }

  if (!isCloudinaryConfigured()) {
    return next(
      new AppError(
        'Cloudinary is not configured. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.',
        500
      )
    );
  }

  const rawFolder = String(req.body?.folder || req.query?.folder || '').trim().toLowerCase();
  const folder = ALLOWED_IMAGE_SUBFOLDERS.has(rawFolder)
    ? `${ENV.CLOUDINARY_FOLDER}/${rawFolder}`
    : ENV.CLOUDINARY_FOLDER;

  const uploaded = await uploadBufferToCloudinary(req.file.buffer, folder);

  res.status(200).json({
    success: true,
    data: {
      url: uploaded.url,
      publicId: uploaded.publicId,
    },
  });
});

export const uploadVideo = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please select a video file to upload.', 400));
  }

  res.status(200).json({
    success: true,
    data: {
      url: `/api/v1/uploads/videos/${req.file.filename}`,
      publicId: req.file.filename,
    },
  });
});

