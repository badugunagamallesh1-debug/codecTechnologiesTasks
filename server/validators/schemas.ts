import { z } from 'zod';

export const StockStatusSchema = z.enum(['in_stock', 'low_stock', 'out_of_stock']);

export const SortOptionSchema = z.enum([
  'relevance',
  'price_asc',
  'price_desc',
  'rating_desc',
  'newest',
  'popularity_desc',
]);

export const ProductSpecsSchema = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])
);

export const CreateProductSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(200, 'Title cannot exceed 200 characters').trim(),
  sku: z.string().min(3, 'SKU must be at least 3 characters').max(50, 'SKU cannot exceed 50 characters').trim().regex(/^[A-Z0-9_-]+$/i, 'SKU must contain only alphanumeric, dash or underscore characters'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000, 'Description is too long').trim(),
  categoryId: z.string().min(1, 'Category ID is required'),
  brand: z.string().min(1, 'Brand is required').max(100).trim(),
  price: z.number().min(0.01, 'Price must be greater than zero').max(1000000, 'Price too high'),
  originalPrice: z.number().min(0.01).max(1000000).optional(),
  stock: z.number().int().min(0, 'Stock cannot be negative').default(0),
  stockStatus: StockStatusSchema.optional(),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().int().min(0).default(0),
  images: z.array(z.string().url('Invalid image URL')).min(1, 'At least one image URL is required'),
  thumbnail: z.string().url('Invalid thumbnail URL').optional(),
  tags: z.array(z.string().trim()).default([]),
  specs: ProductSpecsSchema.default({}),
  featured: z.boolean().optional().default(false),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export const CreateCategorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).trim(),
  slug: z.string().min(2).max(100).trim().regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().max(1000).default(''),
  parentId: z.string().nullable().default(null),
  icon: z.string().optional(),
  image: z.string().url().optional(),
  attributeDefinitions: z.array(
    z.object({
      name: z.string().min(1),
      key: z.string().min(1),
      type: z.enum(['string', 'number', 'select', 'multiselect', 'boolean']),
      options: z.array(z.string()).optional(),
      unit: z.string().optional(),
      required: z.boolean().optional().default(false),
    })
  ).default([]),
});

export const QueryParamsSchema = z.object({
  search: z.string().max(200).optional(),
  categoryId: z.string().optional(),
  categorySlug: z.string().optional(),
  includeSubcategories: z.preprocess((val) => val === 'true' || val === true || val === '1', z.boolean()).optional().default(true),
  brands: z.preprocess((val) => {
    if (typeof val === 'string') return val.split(',').map((s) => s.trim()).filter(Boolean);
    if (Array.isArray(val)) return val;
    return undefined;
  }, z.array(z.string()).optional()),
  minPrice: z.preprocess((val) => (val !== undefined && val !== '' ? Number(val) : undefined), z.number().min(0).optional()),
  maxPrice: z.preprocess((val) => (val !== undefined && val !== '' ? Number(val) : undefined), z.number().min(0).optional()),
  minRating: z.preprocess((val) => (val !== undefined && val !== '' ? Number(val) : undefined), z.number().min(0).max(5).optional()),
  inStockOnly: z.preprocess((val) => val === 'true' || val === true || val === '1', z.boolean()).optional(),
  stockStatuses: z.preprocess((val) => {
    if (typeof val === 'string') return val.split(',').map((s) => s.trim()).filter(Boolean);
    if (Array.isArray(val)) return val;
    return undefined;
  }, z.array(z.string()).optional()),
  tags: z.preprocess((val) => {
    if (typeof val === 'string') return val.split(',').map((s) => s.trim()).filter(Boolean);
    if (Array.isArray(val)) return val;
    return undefined;
  }, z.array(z.string()).optional()),
  sort: SortOptionSchema.default('relevance'),
  page: z.preprocess((val) => (val !== undefined && val !== '' ? parseInt(String(val), 10) : 1), z.number().int().min(1).default(1)),
  limit: z.preprocess((val) => (val !== undefined && val !== '' ? parseInt(String(val), 10) : 12), z.number().int().min(1).max(100).default(12)),
  cursor: z.string().optional(),
});
