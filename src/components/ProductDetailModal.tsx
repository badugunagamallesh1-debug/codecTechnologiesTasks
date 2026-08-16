import React, { useState } from 'react';
import {
  X,
  Star,
  ShoppingBag,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ChevronRight,
  Code,
  Layers,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { Product } from '../types/catalog';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showJson, setShowJson] = useState(false);

  if (!product) return null;

  const images = product.images && product.images.length > 0 ? product.images : [product.thumbnail];
  const activeImage = images[selectedImageIndex] || images[0];

  const handleAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div
      id="product-detail-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="product-detail-modal"
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200 relative my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Close Button */}
        <button
          id="btn-close-product-modal"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-slate-900 shadow-md backdrop-blur-xs transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 max-h-[85vh] overflow-y-auto custom-scrollbar">
          {/* Left Column: Gallery */}
          <div className="p-6 sm:p-8 bg-slate-50 border-r border-slate-100 flex flex-col gap-4">
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-inner">
              <img
                src={activeImage}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {product.discountPercentage && product.discountPercentage > 0 && (
                <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-sm">
                  SAVE {product.discountPercentage}%
                </span>
              )}
            </div>

            {/* Thumbnail selector */}
            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImageIndex(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      selectedImageIndex === i
                        ? 'border-indigo-600 ring-2 ring-indigo-600/20'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-200/60 text-center">
              <div className="p-2 rounded-xl bg-white border border-slate-200/60 flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-indigo-600" />
                <span className="text-[10px] font-semibold text-slate-700">Fast Dispatch</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-slate-200/60 flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="text-[10px] font-semibold text-slate-700">2-Year Warranty</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-slate-200/60 flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-blue-600" />
                <span className="text-[10px] font-semibold text-slate-700">30-Day Return</span>
              </div>
            </div>
          </div>

          {/* Right Column: Details & Technical Specifications */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {/* Category Breadcrumbs */}
              {product.categoryPath && product.categoryPath.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  {product.categoryPath.map((p, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <ChevronRight className="w-3 h-3 text-slate-300" />}
                      <span className="font-medium text-slate-600">{p}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Brand & Stock */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                  {product.brand}
                </span>
                <span className="text-xs text-slate-400 font-mono">SKU: {product.sku}</span>
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                {product.title}
              </h2>

              {/* Rating & Stock */}
              <div className="flex items-center gap-3">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200 fill-slate-200'
                      }`}
                    />
                  ))}
                  <span className="ml-2 font-bold text-slate-800 text-sm">
                    {product.rating}
                  </span>
                </div>
                <span className="text-slate-400 text-xs">
                  ({product.reviewCount} customer reviews)
                </span>
                <span className="text-slate-200">|</span>
                <span
                  className={`text-xs font-bold ${
                    product.stock > 10
                      ? 'text-emerald-600'
                      : product.stock > 0
                      ? 'text-amber-600'
                      : 'text-rose-600'
                  }`}
                >
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              {/* Price */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-baseline justify-between">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900">
                      ${product.price.toLocaleString()}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-base text-slate-400 line-through">
                        ${product.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Includes all applicable taxes & indexed REST delivery
                  </span>
                </div>
                {product.discountPercentage && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">
                    {product.discountPercentage}% OFF
                  </span>
                )}
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Overview
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Specifications Sheet */}
              {product.specs && Object.keys(product.specs).length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Technical Specifications
                  </h4>
                  <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 text-xs">
                    {Object.entries(product.specs).map(([key, val]) => (
                      <div key={key} className="flex justify-between p-2.5 bg-white even:bg-slate-50">
                        <span className="font-semibold text-slate-600 capitalize">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </span>
                        <span className="font-mono text-slate-900 font-medium text-right">
                          {Array.isArray(val) ? val.join(', ') : String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Developer JSON Inspector Toggle */}
              <div className="pt-2">
                <button
                  onClick={() => setShowJson(!showJson)}
                  className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 font-mono transition-colors"
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>{showJson ? 'Hide REST JSON Model' : 'View REST API JSON Payload'}</span>
                </button>

                {showJson && (
                  <pre className="mt-2 p-3 bg-slate-900 text-emerald-400 rounded-xl text-[11px] font-mono overflow-x-auto max-h-48 custom-scrollbar">
                    {JSON.stringify(product, null, 2)}
                  </pre>
                )}
              </div>
            </div>

            {/* Bottom Actions: Quantity & Add to Cart */}
            <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="flex items-center border border-slate-300 rounded-xl overflow-hidden bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30 text-sm font-bold"
                >
                  -
                </button>
                <span className="px-3 py-2 text-xs font-bold text-slate-900 min-w-8 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30 text-sm font-bold"
                >
                  +
                </button>
              </div>

              <button
                id="btn-modal-add-to-cart"
                onClick={handleAdd}
                disabled={product.stock <= 0}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-6 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-all shadow-md"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {product.stock > 0
                    ? `Add to Cart - $${(product.price * quantity).toLocaleString()}`
                    : 'Out of Stock'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
