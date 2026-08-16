import {
  Category,
  CategoryTreeNode,
  FacetResult,
  FilterState,
  IndexStats,
  PaginatedResponse,
  Product,
  QueryExecutionPlan,
} from '../types/catalog';

export class ApiClient {
  private baseUrl = '/api';

  // Build query string from FilterState
  private buildQueryString(filters: Partial<FilterState>): string {
    const params = new URLSearchParams();

    if (filters.search && filters.search.trim()) {
      params.append('search', filters.search.trim());
    }

    if (filters.categoryId) {
      params.append('categoryId', filters.categoryId);
    }

    if (filters.categorySlug) {
      params.append('categorySlug', filters.categorySlug);
    }

    if (filters.includeSubcategories !== undefined) {
      params.append('includeSubcategories', String(filters.includeSubcategories));
    }

    if (filters.brands && filters.brands.length > 0) {
      params.append('brands', filters.brands.join(','));
    }

    if (filters.minPrice !== undefined && filters.minPrice > 0) {
      params.append('minPrice', String(filters.minPrice));
    }

    if (filters.maxPrice !== undefined && filters.maxPrice > 0) {
      params.append('maxPrice', String(filters.maxPrice));
    }

    if (filters.minRating !== undefined && filters.minRating > 0) {
      params.append('minRating', String(filters.minRating));
    }

    if (filters.inStockOnly) {
      params.append('inStockOnly', 'true');
    }

    if (filters.stockStatuses && filters.stockStatuses.length > 0) {
      params.append('stockStatuses', filters.stockStatuses.join(','));
    }

    if (filters.tags && filters.tags.length > 0) {
      params.append('tags', filters.tags.join(','));
    }

    if (filters.sort) {
      params.append('sort', filters.sort);
    }

    if (filters.page) {
      params.append('page', String(filters.page));
    }

    if (filters.limit) {
      params.append('limit', String(filters.limit));
    }

    // Dynamic specs
    if (filters.specs) {
      Object.entries(filters.specs).forEach(([key, values]) => {
        if (values && values.length > 0) {
          params.append(`specs.${key}`, values.join(','));
        }
      });
    }

    return params.toString();
  }

  // Fetch Products
  public async getProducts(
    filters: Partial<FilterState>,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Product>> {
    const qs = this.buildQueryString(filters);
    const url = `${this.baseUrl}/products${qs ? `?${qs}` : ''}`;
    const res = await fetch(url, { signal });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to fetch products' }));
      throw new Error(err.detail || `HTTP Error ${res.status}`);
    }
    return res.json();
  }

  // Fetch Single Product by ID or Slug
  public async getProduct(idOrSlug: string, signal?: AbortSignal): Promise<Product> {
    const url = `${this.baseUrl}/products/${encodeURIComponent(idOrSlug)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Product not found' }));
      throw new Error(err.detail || `HTTP Error ${res.status}`);
    }
    const json = await res.json();
    return json.data;
  }

  // Fetch Facets & Aggregations
  public async getFacets(
    filters: Partial<FilterState>,
    signal?: AbortSignal
  ): Promise<FacetResult> {
    const qs = this.buildQueryString(filters);
    const url = `${this.baseUrl}/facets${qs ? `?${qs}` : ''}`;
    const res = await fetch(url, { signal });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to fetch facets' }));
      throw new Error(err.detail || `HTTP Error ${res.status}`);
    }
    const json = await res.json();
    return json.data;
  }

  // Fetch Categories Tree
  public async getCategoriesTree(signal?: AbortSignal): Promise<CategoryTreeNode[]> {
    const url = `${this.baseUrl}/categories/tree`;
    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error('Failed to fetch category hierarchy tree');
    }
    const json = await res.json();
    return json.data;
  }

  // Fetch All Flat Categories
  public async getCategories(signal?: AbortSignal): Promise<Category[]> {
    const url = `${this.baseUrl}/categories`;
    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error('Failed to fetch categories');
    }
    const json = await res.json();
    return json.data;
  }

  // Create Product
  public async createProduct(productData: Partial<Product>): Promise<Product> {
    const url = `${this.baseUrl}/products`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    const json = await res.json();
    if (!res.ok) {
      const msg = json.detail || (json.errors ? json.errors.map((e: any) => `${e.field}: ${e.message}`).join(', ') : 'Failed to create product');
      throw new Error(msg);
    }
    return json.data;
  }

  // Update Product
  public async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const url = `${this.baseUrl}/products/${encodeURIComponent(id)}`;
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) {
      const msg = json.detail || (json.errors ? json.errors.map((e: any) => `${e.field}: ${e.message}`).join(', ') : 'Failed to update product');
      throw new Error(msg);
    }
    return json.data;
  }

  // Delete Product
  public async deleteProduct(id: string): Promise<void> {
    const url = `${this.baseUrl}/products/${encodeURIComponent(id)}`;
    const res = await fetch(url, { method: 'DELETE' });
    if (!res.ok) {
      const json = await res.json().catch(() => ({ detail: 'Failed to delete product' }));
      throw new Error(json.detail || 'Failed to delete product');
    }
  }

  // Query Plan & Explainer
  public async explainQuery(
    filters: Partial<FilterState>
  ): Promise<{ executionPlan: QueryExecutionPlan; indexStats: IndexStats[] }> {
    const qs = this.buildQueryString(filters);
    const url = `${this.baseUrl}/explain${qs ? `?${qs}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to explain query');
    return res.json();
  }

  // Index Stats & Database Metrics
  public async getIndexMetrics(): Promise<{ indexes: IndexStats[]; totalIndexes: number; catalogSize: number }> {
    const url = `${this.baseUrl}/metrics/indexes`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch index metrics');
    const json = await res.json();
    return json.data;
  }

  // Reset Seed
  public async resetSeed(): Promise<void> {
    const url = `${this.baseUrl}/system/reset-seed`;
    const res = await fetch(url, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset catalog seed data');
  }

  // Generic raw runner for the API Sandbox Explorer
  public async executeRawRequest(method: string, endpoint: string, body?: string): Promise<{
    status: number;
    statusText: string;
    headers: Record<string, string>;
    data: any;
    durationMs: number;
  }> {
    const start = performance.now();
    const headers: Record<string, string> = {};
    if (body && (method === 'POST' || method === 'PUT')) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(endpoint, {
      method,
      headers,
      body: body ? body : undefined,
    });

    const durationMs = parseFloat((performance.now() - start).toFixed(2));
    const resHeaders: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      resHeaders[key] = value;
    });

    let data: any;
    try {
      data = await res.json();
    } catch {
      data = await res.text();
    }

    return {
      status: res.status,
      statusText: res.statusText,
      headers: resHeaders,
      data,
      durationMs,
    };
  }
}

export const api = new ApiClient();
