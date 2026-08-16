import React from 'react';
import {
  Star,
  ShoppingBag,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Tag,
} from 'lucide-react';
import { Product } from '../types/catalog';

interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
  onQuickView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  viewMode,
  onQuickView,
  onEdit,
  onDelete,
  onAddToCart,
}) => {
  const getStockBadge = () => {
    switch (product.stockStatus) {
      case 'in_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
            <span>In Stock ({product.stock})</span>
          </span>
        );
      case 'low_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            <AlertTriangle className="w-3 h-3" />
            <span>Only {product.stock} left</span>
          </span>
        );
      case 'out_of_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
            <XCircle className="w-3 h-3" />
            <span>Backorder</span>
          </span>
        );
    }
  };

  // Format key specs for quick scan
  const keySpecs = Object.entries(product.specs || {})
    .slice(0, 3)
    .map(([key, val]) => `${Array.isArray(val) ? val.join('/') : val}`);

  if (viewMode === 'list') {
    return (
      <div
        id={`product-card-${product.id}`}
        className="group relative bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-slate-300 hover:shadow-md transition-all flex flex-col sm:flex-row gap-5 items-start sm:items-center"
      >
        {/* Product Image */}
        <div className="relative w-full sm:w-44 h-44 rounded-xl overflow-hidden bg-slate-100 shrink-0">
          <img
            src={product.thumbnail || product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {product.discountPercentage && product.discountPercentage > 0 && (
            <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shadow-xs">
              -{product.discountPercentage}%
            </span>
          )}
        </div>

        {/* Content Info */}
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              {product.brand}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500 font-mono">{product.sku}</span>
            {getStockBadge()}
          </div>

          <h3
            onClick={() => onQuickView(product)}
            className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer line-clamp-1"
          >
            {product.title}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="ml-1 font-bold text-slate-800">{product.rating}</span>
            </div>
            <span className="text-slate-400">({product.reviewCount} reviews)</span>
          </div>

          {/* Specs Chips */}
          {keySpecs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {keySpecs.map((spec, i) => (
                <span
                  key={i}
                  className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Price & Actions */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
          <div className="text-left sm:text-right">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-slate-900">
                ${product.price.toLocaleString()}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  ${product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 block">Taxes & shipping incl.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onQuickView(product)}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              title="Quick Preview"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEdit(product)}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              title="Edit Product"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(product.id)}
              className="p-2 rounded-xl border border-slate-200 text-rose-500 hover:bg-rose-50 hover:border-rose-200 transition-colors"
              title="Delete Product"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              id={`btn-add-to-cart-${product.id}`}
              onClick={() => onAddToCart(product)}
              disabled={product.stock <= 0}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-colors shadow-xs"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default Grid View
  return (
    <div
      id={`product-card-${product.id}`}
      className="group relative bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-slate-300 hover:shadow-lg transition-all flex flex-col"
    >
      {/* Image Showcase */}
      <div className="relative w-full aspect-4/3 bg-slate-100 overflow-hidden">
        <img
          src={product.thumbnail || product.images[0]}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Discount Tag */}
        {product.discountPercentage && product.discountPercentage > 0 && (
          <span className="absolute top-3 left-3 bg-rose-600 text-white text-[11px] font-black px-2 py-0.5 rounded-lg shadow-sm tracking-tight">
            -{product.discountPercentage}%
          </span>
        )}

        {/* Hover Quick View Button */}
        <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-4">
          <button
            onClick={() => onQuickView(product)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-xl shadow-lg transition-transform hover:scale-105"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
        </div>

        {/* Top-Right Quick Action Menu */}
        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(product);
            }}
            className="p-1.5 rounded-lg bg-white/90 text-slate-700 hover:text-slate-900 shadow-sm transition-colors"
            title="Edit Product"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(product.id);
            }}
            className="p-1.5 rounded-lg bg-white/90 text-rose-600 hover:bg-rose-50 shadow-sm transition-colors"
            title="Delete Product"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              {product.brand}
            </span>
            {getStockBadge()}
          </div>

          <h3
            onClick={() => onQuickView(product)}
            className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 cursor-pointer leading-snug"
          >
            {product.title}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 text-xs pt-0.5">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="ml-1 font-bold text-slate-800">{product.rating}</span>
            </div>
            <span className="text-slate-400 text-[11px]">
              ({product.reviewCount} reviews)
            </span>
          </div>

          {/* Key Specs */}
          {keySpecs.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1.5">
              {keySpecs.map((spec, i) => (
                <span
                  key={i}
                  className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card Footer: Price & Add to Cart */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-slate-900">
                ${product.price.toLocaleString()}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  ${product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
          </div>

          <button
            id={`btn-grid-add-${product.id}`}
            onClick={() => onAddToCart(product)}
            disabled={product.stock <= 0}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-all shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
