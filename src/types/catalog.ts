export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductSpecs {
  [key: string]: string | number | boolean | string[];
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  slug: string;
  description: string;
  categoryId: string;
  categoryPath?: string[];
  brand: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  stockStatus: StockStatus;
  images: string[];
  thumbnail: string;
  tags: string[];
  specs: ProductSpecs;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AttributeDefinition {
  name: string;
  key: string;
  type: 'string' | 'number' | 'select' | 'multiselect' | 'boolean';
  options?: string[];
  unit?: string;
  required?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  icon?: string;
  image?: string;
  attributeDefinitions: AttributeDefinition[];
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
  level: number;
  path: string[];
}

export type SortOption =
  | 'relevance'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'newest'
  | 'popularity_desc';

export type ScanType = 'INDEX_SEEK' | 'INDEX_SCAN' | 'COLLSCAN' | 'FULLTEXT_INDEX';

export interface QueryExecutionPlan {
  indexUsed: string | null;
  scanType: ScanType;
  totalDocumentsInCatalog: number;
  documentsExamined: number;
  documentsMatched: number;
  documentsReturned: number;
  executionTimeMs: number;
  indexLookupTimeMs: number;
  filterTimeMs: number;
  sortTimeMs: number;
  efficiencyPercentage: number;
  optimized: boolean;
  querySummary: string;
}

export interface FacetOption {
  value: string;
  count: number;
  label?: string;
}

export interface FacetResult {
  brands: FacetOption[];
  categories: { id: string; name: string; count: number; slug: string }[];
  priceRange: { min: number; max: number };
  ratingDistribution: { rating: number; count: number }[];
  stockDistribution: { status: StockStatus; count: number }[];
  dynamicSpecs: {
    [key: string]: FacetOption[];
  };
}

export interface PaginatedResponse<T> {
  status: number;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    nextCursor?: string | null;
  };
  executionPlan: QueryExecutionPlan;
}

export interface FilterState {
  search: string;
  categoryId?: string;
  categorySlug?: string;
  includeSubcategories: boolean;
  brands: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  stockStatuses: StockStatus[];
  tags: string[];
  specs: Record<string, string[]>;
  sort: SortOption;
  page: number;
  limit: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface IndexStats {
  name: string;
  type: 'HASH' | 'BTREE_SORTED' | 'COMPOUND' | 'INVERTED_FULLTEXT';
  fields: string[];
  entriesCount: number;
  description: string;
}
