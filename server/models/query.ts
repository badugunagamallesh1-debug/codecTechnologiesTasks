export type SortOption =
  | 'relevance'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'newest'
  | 'popularity_desc';

export interface ProductQueryParams {
  search?: string;
  categoryId?: string;
  categorySlug?: string;
  includeSubcategories?: boolean;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  stockStatuses?: string[];
  tags?: string[];
  specs?: Record<string, string | string[]>;
  sort?: SortOption;
  page?: number;
  limit?: number;
  cursor?: string;
}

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

export interface PaginatedResult<T> {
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
