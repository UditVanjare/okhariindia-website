import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    trim: true,
  },
  label: {
    type: String,
    required: true,
    trim: true, // e.g. "100g", "200g", "500g", "1kg", "Classic Roasted"
  },
  weightGrams: {
    type: Number,
    default: 100,
  },
  price: {
    type: Number,
    required: true, // in paise: e.g. 14900 for ₹149
  },
  mrp: {
    type: Number,
    required: true, // in paise: e.g. 17500 for ₹175
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
});

const nutritionSchema = new mongoose.Schema({
  label: { type: String, required: true }, // e.g. "Energy", "Protein", "Carbohydrates"
  value: { type: String, required: true }, // e.g. "360 kcal", "8.2g"
});

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  alt: { type: String, default: '' },
});

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    hindiName: {
      type: String,
      default: '',
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    ingredients: {
      type: String,
      default: '',
    },
    nutrition: [nutritionSchema],
    howToUse: {
      type: String,
      default: '',
    },
    storage: {
      type: String,
      default: 'Store in a cool, dry place away from direct sunlight. Keep the container airtight after opening.',
    },
    features: [{ type: String }], // e.g. "100% Pure", "No Preservatives", "Stone Ground"
    suitableFor: [{ type: String }], // e.g. "Everyday Cooking", "Ayurvedic Diets", "Vegan"
    isVeg: {
      type: Boolean,
      default: true,
    },
    images: [imageSchema],
    variants: [variantSchema],
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
    },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
    },
    ratingAvg: {
      type: Number,
      default: 4.8,
    },
    ratingCount: {
      type: Number,
      default: 42,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ category: 1, status: 1 });
productSchema.index({ isFeatured: 1, status: 1 });
productSchema.index({ name: 'text', shortDescription: 'text', ingredients: 'text' });

export const Product = mongoose.model('Product', productSchema);
