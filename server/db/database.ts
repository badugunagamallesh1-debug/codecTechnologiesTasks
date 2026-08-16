import { Category } from '../models/category';
import { Product } from '../models/product';
import { initialCategories, initialProducts } from './seedData';
import { productIndexer } from './indexer';

export class CatalogDatabase {
  private categories = new Map<string, Category>();
  private products = new Map<string, Product>();
  private isInitialized = false;

  constructor() {
    this.initialize();
  }

  public initialize(): void {
    this.categories.clear();
    this.products.clear();
    productIndexer.clear();

    // Load initial categories
    for (const cat of initialCategories) {
      this.categories.set(cat.id, { ...cat });
    }

    // Load initial products
    for (const prod of initialProducts) {
      this.products.set(prod.id, { ...prod });
    }

    // Compute initial product counts on categories
    this.refreshCategoryProductCounts();

    // Rebuild index
    productIndexer.rebuild(Array.from(this.products.values()));
    this.isInitialized = true;
    console.log(`[Database] Initialized with ${this.categories.size} categories and ${this.products.size} products indexed.`);
  }

  public resetToSeed(): { categoriesCount: number; productsCount: number } {
    this.initialize();
    return {
      categoriesCount: this.categories.size,
      productsCount: this.products.size,
    };
  }

  // --- Category Operations ---
  public getAllCategories(): Category[] {
    return Array.from(this.categories.values());
  }

  public getCategoryById(id: string): Category | undefined {
    return this.categories.get(id);
  }

  public getCategoryBySlug(slug: string): Category | undefined {
    return Array.from(this.categories.values()).find(
      (c) => c.slug.toLowerCase() === slug.toLowerCase()
    );
  }

  public addCategory(category: Category): Category {
    this.categories.set(category.id, category);
    this.refreshCategoryProductCounts();
    return category;
  }

  public updateCategory(id: string, updates: Partial<Category>): Category | null {
    const existing = this.categories.get(id);
    if (!existing) return null;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.categories.set(id, updated);
    return updated;
  }

  public deleteCategory(id: string): boolean {
    const deleted = this.categories.delete(id);
    if (deleted) {
      this.refreshCategoryProductCounts();
    }
    return deleted;
  }

  // --- Product Operations ---
  public getAllProducts(): Product[] {
    return Array.from(this.products.values());
  }

  public getProductById(id: string): Product | undefined {
    return productIndexer.getById(id) || this.products.get(id);
  }

  public getProductBySlug(slug: string): Product | undefined {
    return productIndexer.getBySlug(slug);
  }

  public getProductBySku(sku: string): Product | undefined {
    return productIndexer.getBySku(sku);
  }

  public addProduct(product: Product): Product {
    this.products.set(product.id, product);
    productIndexer.indexProduct(product);
    this.refreshCategoryProductCounts();
    return product;
  }

  public updateProduct(id: string, updates: Partial<Product>): Product | null {
    const existing = this.products.get(id);
    if (!existing) return null;

    // Unindex existing
    productIndexer.unindexProduct(id);

    const updated: Product = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    // Calculate stockStatus if stock was changed
    if (updates.stock !== undefined && !updates.stockStatus) {
      if (updated.stock <= 0) updated.stockStatus = 'out_of_stock';
      else if (updated.stock <= 10) updated.stockStatus = 'low_stock';
      else updated.stockStatus = 'in_stock';
    }

    this.products.set(id, updated);
    productIndexer.indexProduct(updated);
    this.refreshCategoryProductCounts();
    return updated;
  }

  public deleteProduct(id: string): boolean {
    const exists = this.products.has(id);
    if (!exists) return false;

    productIndexer.unindexProduct(id);
    this.products.delete(id);
    this.refreshCategoryProductCounts();
    return true;
  }

  // Helper to calculate category counts recursively
  public refreshCategoryProductCounts(): void {
    const directCounts = new Map<string, number>();

    // Count direct products
    this.products.forEach((p) => {
      directCounts.set(p.categoryId, (directCounts.get(p.categoryId) || 0) + 1);
    });

    // Build hierarchy to aggregate counts
    this.categories.forEach((cat) => {
      let count = directCounts.get(cat.id) || 0;
      // If it's a parent category, sum up child category counts
      if (!cat.parentId) {
        const childCats = Array.from(this.categories.values()).filter(
          (c) => c.parentId === cat.id
        );
        childCats.forEach((child) => {
          count += directCounts.get(child.id) || 0;
        });
      }
      cat.productCount = count;
    });
  }
}

export const db = new CatalogDatabase();
