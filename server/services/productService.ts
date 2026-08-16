import { FacetResult, Product, StockStatus } from '../models/product';
import { PaginatedResult, ProductQueryParams, QueryExecutionPlan } from '../models/query';
import { productRepository } from '../repositories/productRepository';
import { categoryRepository } from '../repositories/categoryRepository';

export class ProductService {
  public async getProducts(
    params: ProductQueryParams
  ): Promise<PaginatedResult<Product>> {
    let categoryIdsToInclude: string[] | undefined = undefined;

    // Resolve category filter (either by ID or Slug, with optional subcategories inclusion)
    if (params.categorySlug) {
      const cat = categoryRepository.findBySlug(params.categorySlug);
      if (cat) {
        params.categoryId = cat.id;
      }
    }

    if (params.categoryId) {
      if (params.includeSubcategories !== false) {
        categoryIdsToInclude = categoryRepository.getSubcategoryIds(params.categoryId);
      } else {
        categoryIdsToInclude = [params.categoryId];
      }
    }

    // Execute indexed query
    const { matchedProducts, plan } = productRepository.executeQuery(
      params,
      categoryIdsToInclude
    );

    const total = matchedProducts.length;
    const page = params.page || 1;
    const limit = params.limit || 12;
    const totalPages = Math.ceil(total / limit) || 1;

    // Offset-based slice
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedProducts = matchedProducts.slice(startIndex, endIndex);

    // Cursor generation for pagination
    let nextCursor: string | null = null;
    if (endIndex < total && paginatedProducts.length > 0) {
      const lastItem = paginatedProducts[paginatedProducts.length - 1];
      nextCursor = Buffer.from(`${lastItem.id}:${page + 1}`).toString('base64');
    }

    plan.documentsReturned = paginatedProducts.length;

    return {
      data: paginatedProducts,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        nextCursor,
      },
      executionPlan: plan,
    };
  }

  public getProductById(id: string): Product | undefined {
    return productRepository.findById(id);
  }

  public getProductBySlug(slug: string): Product | undefined {
    return productRepository.findBySlug(slug);
  }

  public getFacets(params: ProductQueryParams): FacetResult {
    let categoryIdsToInclude: string[] | undefined = undefined;

    if (params.categorySlug) {
      const cat = categoryRepository.findBySlug(params.categorySlug);
      if (cat) params.categoryId = cat.id;
    }

    if (params.categoryId) {
      if (params.includeSubcategories !== false) {
        categoryIdsToInclude = categoryRepository.getSubcategoryIds(params.categoryId);
      } else {
        categoryIdsToInclude = [params.categoryId];
      }
    }

    // Create a copy of query params without facet-limiting filters to compute potential counts
    const baseQueryParams: ProductQueryParams = {
      search: params.search,
      categoryId: params.categoryId,
      includeSubcategories: params.includeSubcategories,
    };

    const { matchedProducts } = productRepository.executeQuery(
      baseQueryParams,
      categoryIdsToInclude
    );

    const brandCounts = new Map<string, number>();
    const ratingCounts = new Map<number, number>([
      [5, 0],
      [4, 0],
      [3, 0],
      [2, 0],
      [1, 0],
    ]);
    const stockCounts = new Map<StockStatus, number>([
      ['in_stock', 0],
      ['low_stock', 0],
      ['out_of_stock', 0],
    ]);

    let minPrice = Number.MAX_SAFE_INTEGER;
    let maxPrice = 0;

    const dynamicSpecMaps = new Map<string, Map<string, number>>();

    // Get current category definition to know relevant spec attributes
    let relevantCategory = params.categoryId
      ? categoryRepository.findById(params.categoryId)
      : undefined;

    const specKeysToTrack = new Set<string>();
    if (relevantCategory && relevantCategory.attributeDefinitions) {
      relevantCategory.attributeDefinitions.forEach((attr) => specKeysToTrack.add(attr.key));
    }

    matchedProducts.forEach((p) => {
      // Brands
      brandCounts.set(p.brand, (brandCounts.get(p.brand) || 0) + 1);

      // Price bounds
      if (p.price < minPrice) minPrice = p.price;
      if (p.price > maxPrice) maxPrice = p.price;

      // Rating brackets (floor)
      const r = Math.floor(p.rating);
      if (r >= 1 && r <= 5) {
        ratingCounts.set(r, (ratingCounts.get(r) || 0) + 1);
      }

      // Stock
      stockCounts.set(p.stockStatus, (stockCounts.get(p.stockStatus) || 0) + 1);

      // Dynamic specs
      if (p.specs) {
        Object.entries(p.specs).forEach(([k, v]) => {
          if (!dynamicSpecMaps.has(k)) {
            dynamicSpecMaps.set(k, new Map());
          }
          const valMap = dynamicSpecMaps.get(k)!;
          const valStr = Array.isArray(v) ? v.join(', ') : String(v);
          valMap.set(valStr, (valMap.get(valStr) || 0) + 1);
        });
      }
    });

    // Format category facets
    const allCategories = categoryRepository.findAll();
    const catFacets = allCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      count: c.productCount || 0,
    }));

    // Format dynamic specs
    const dynamicSpecsResult: Record<string, { value: string; count: number }[]> = {};
    dynamicSpecMaps.forEach((map, key) => {
      dynamicSpecsResult[key] = Array.from(map.entries()).map(([value, count]) => ({
        value,
        count,
      }));
    });

    return {
      brands: Array.from(brandCounts.entries()).map(([value, count]) => ({
        value,
        count,
      })),
      categories: catFacets,
      priceRange: {
        min: minPrice === Number.MAX_SAFE_INTEGER ? 0 : minPrice,
        max: maxPrice === 0 ? 5000 : maxPrice,
      },
      ratingDistribution: Array.from(ratingCounts.entries()).map(([rating, count]) => ({
        rating,
        count,
      })),
      stockDistribution: Array.from(stockCounts.entries()).map(([status, count]) => ({
        status,
        count,
      })),
      dynamicSpecs: dynamicSpecsResult,
    };
  }

  public createProduct(data: Partial<Product>): Product {
    // Unique SKU check
    if (data.sku && productRepository.findBySku(data.sku)) {
      const error: any = new Error(`A product with SKU "${data.sku}" already exists.`);
      error.statusCode = 409;
      error.code = 'SKU_ALREADY_EXISTS';
      throw error;
    }

    // Generate unique slug
    let baseSlug = data.title
      ? data.title
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
      : 'product';
    let slug = baseSlug;
    let counter = 1;
    while (productRepository.findBySlug(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const id = `prod_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const category = data.categoryId ? categoryRepository.findById(data.categoryId) : undefined;
    const categoryBreadcrumbs = data.categoryId
      ? categoryRepository.getBreadcrumbs(data.categoryId).map((c) => c.name)
      : [];

    const stock = data.stock ?? 0;
    let stockStatus: StockStatus = 'in_stock';
    if (stock <= 0) stockStatus = 'out_of_stock';
    else if (stock <= 10) stockStatus = 'low_stock';

    const newProduct: Product = {
      id,
      sku: data.sku || `SKU-${Date.now()}`,
      title: data.title || 'Untitled Product',
      slug,
      description: data.description || '',
      categoryId: data.categoryId || '',
      categoryPath: categoryBreadcrumbs,
      brand: data.brand || 'Unbranded',
      price: data.price ?? 0,
      originalPrice: data.originalPrice,
      discountPercentage:
        data.originalPrice && data.price && data.originalPrice > data.price
          ? Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100)
          : undefined,
      rating: data.rating ?? 5.0,
      reviewCount: data.reviewCount ?? 0,
      stock,
      stockStatus: data.stockStatus || stockStatus,
      images: data.images && data.images.length > 0 ? data.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'],
      thumbnail: data.thumbnail || (data.images && data.images[0]) || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
      tags: data.tags || [],
      specs: data.specs || {},
      featured: data.featured ?? false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return productRepository.create(newProduct);
  }

  public updateProduct(id: string, updates: Partial<Product>): Product {
    const existing = productRepository.findById(id);
    if (!existing) {
      const error: any = new Error(`Product with ID "${id}" was not found.`);
      error.statusCode = 404;
      error.code = 'PRODUCT_NOT_FOUND';
      throw error;
    }

    // SKU conflict check
    if (updates.sku && updates.sku !== existing.sku) {
      const existingSku = productRepository.findBySku(updates.sku);
      if (existingSku && existingSku.id !== id) {
        const error: any = new Error(`SKU "${updates.sku}" is already in use by another product.`);
        error.statusCode = 409;
        error.code = 'SKU_ALREADY_EXISTS';
        throw error;
      }
    }

    // If category changed, update categoryPath
    if (updates.categoryId && updates.categoryId !== existing.categoryId) {
      updates.categoryPath = categoryRepository
        .getBreadcrumbs(updates.categoryId)
        .map((c) => c.name);
    }

    const updated = productRepository.update(id, updates);
    if (!updated) {
      throw new Error(`Failed to update product ${id}`);
    }
    return updated;
  }

  public deleteProduct(id: string): boolean {
    const existing = productRepository.findById(id);
    if (!existing) {
      const error: any = new Error(`Product with ID "${id}" was not found.`);
      error.statusCode = 404;
      error.code = 'PRODUCT_NOT_FOUND';
      throw error;
    }
    return productRepository.delete(id);
  }
}

export const productService = new ProductService();
