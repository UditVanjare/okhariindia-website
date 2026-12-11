import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    category,
    q,
    minPrice,
    maxPrice,
    weight,
    veg,
    inStock,
    featured,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const query = { status: 'published' };

  // Category filter (can be slug or ObjectId)
  if (category && category !== 'all') {
    let catDoc = null;
    if (category.match(/^[0-9a-fA-F]{24}$/)) {
      catDoc = await Category.findById(category);
    } else {
      catDoc = await Category.findOne({ slug: category });
    }
    if (catDoc) {
      query.category = catDoc._id;
    }
  }

  // Text search
  if (q && q.trim()) {
    query.$or = [
      { name: { $regex: q.trim(), $options: 'i' } },
      { shortDescription: { $regex: q.trim(), $options: 'i' } },
      { hindiName: { $regex: q.trim(), $options: 'i' } },
    ];
  }

  // Veg filter
  if (veg === 'true') {
    query.isVeg = true;
  }

  // Featured filter
  if (featured === 'true') {
    query.isFeatured = true;
  }

  // Price filter (in paise)
  if (minPrice || maxPrice) {
    query['variants.price'] = {};
    if (minPrice) query['variants.price'].$gte = parseInt(minPrice, 10);
    if (maxPrice) query['variants.price'].$lte = parseInt(maxPrice, 10);
  }

  // In-stock filter
  if (inStock === 'true') {
    query['variants.stock'] = { $gt: 0 };
  }

  // Weight filter
  if (weight) {
    query['variants.label'] = { $regex: weight, $options: 'i' };
  }

  // Sorting
  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') {
    sortOption = { 'variants.0.price': 1 };
  } else if (sort === 'price_desc') {
    sortOption = { 'variants.0.price': -1 };
  } else if (sort === 'popular') {
    sortOption = { ratingAvg: -1, ratingCount: -1 };
  } else if (sort === 'featured') {
    sortOption = { isFeatured: -1, createdAt: -1 };
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, parseInt(limit, 10));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: products,
    meta: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getProductBySlug = asyncHandler(async (req, res, next) => {
  const { slug } = req.params;

  const product = await Product.findOne({ slug, status: 'published' })
    .populate('category', 'name slug description')
    .lean();

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  // Related products from the same category
  const relatedProducts = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
    status: 'published',
  })
    .limit(4)
    .lean();

  res.status(200).json({
    success: true,
    data: {
      product,
      relatedProducts,
    },
  });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: categories,
  });
});

