import { Product } from '../models/product';
import { ProductQueryParams, QueryExecutionPlan } from '../models/query';
import { db } from '../db/database';
import { productIndexer } from '../db/indexer';

export class ProductRepository {
  public findById(id: string): Product | undefined {
    return db.getProductById(id);
  }

  public findBySlug(slug: string): Product | undefined {
    return db.getProductBySlug(slug);
  }

  public findBySku(sku: string): Product | undefined {
    return db.getProductBySku(sku);
  }

  public executeQuery(
    params: ProductQueryParams,
    categoryIdsToInclude?: string[]
  ): {
    matchedProducts: Product[];
    scores?: Map<string, number>;
    plan: QueryExecutionPlan;
  } {
    return productIndexer.executeQuery(params, categoryIdsToInclude);
  }

  public create(product: Product): Product {
    return db.addProduct(product);
  }

  public update(id: string, updates: Partial<Product>): Product | null {
    return db.updateProduct(id, updates);
  }

  public delete(id: string): boolean {
    return db.deleteProduct(id);
  }

  public count(): number {
    return db.getAllProducts().length;
  }

  public getAll(): Product[] {
    return db.getAllProducts();
  }
}

export const productRepository = new ProductRepository();
