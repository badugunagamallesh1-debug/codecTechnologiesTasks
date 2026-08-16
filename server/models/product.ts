export interface ProductSpecs {
  [key: string]: string | number | boolean | string[];
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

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
