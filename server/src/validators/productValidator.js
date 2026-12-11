import { z } from 'zod';

export const variantSchema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  label: z.string().min(1, 'Label is required'),
  weightGrams: z.number().positive().default(100),
  price: z.number().int().nonnegative('Price must be positive integer paise'),
  mrp: z.number().int().nonnegative('MRP must be positive integer paise'),
  stock: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),
});

export const productCreateSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  hindiName: z.string().optional().default(''),
  slug: z.string().min(2, 'Slug is required'),
  category: z.string().optional().or(z.null()),
  shortDescription: z.string().min(5, 'Short description is required'),
  description: z.string().min(10, 'Full description is required'),
  ingredients: z.string().optional().default(''),
  nutrition: z.array(z.object({ label: z.string(), value: z.string() })).optional().default([]),
  howToUse: z.string().optional().default(''),
  storage: z.string().optional().default(''),
  features: z.array(z.string()).optional().default([]),
  suitableFor: z.array(z.string()).optional().default([]),
  isVeg: z.boolean().default(true),
  images: z.array(z.object({ url: z.string(), publicId: z.string().optional(), alt: z.string().optional() })).min(1, 'At least one image is required'),
  variants: z.array(variantSchema).min(1, 'At least one variant is required'),
  isFeatured: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
  seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
});

export const categoryCreateSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  slug: z.string().min(2, 'Slug is required'),
  description: z.string().optional().default(''),
  image: z.object({ url: z.string(), publicId: z.string().optional() }).optional(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

