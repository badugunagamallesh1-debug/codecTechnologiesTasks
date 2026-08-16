import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Sparkles,
  Layers,
  Save,
  Tag,
  Image as ImageIcon,
  DollarSign,
  Package,
} from 'lucide-react';
import { Category, Product } from '../types/catalog';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Product>) => Promise<void>;
  initialProduct?: Product | null;
  categories: Category[];
  isSubmitting: boolean;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialProduct,
  categories,
  isSubmitting,
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    title: '',
    sku: '',
    brand: '',
    categoryId: '',
    price: 0,
    originalPrice: undefined,
    stock: 10,
    description: '',
    images: [''],
    thumbnail: '',
    tags: [],
    specs: {},
    rating: 5.0,
    reviewCount: 0,
    featured: false,
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialProduct) {
      setFormData({
        ...initialProduct,
        images: initialProduct.images.length > 0 ? initialProduct.images : [''],
        specs: initialProduct.specs ? { ...initialProduct.specs } : {},
      });
    } else {
      // Default initial state
      const defaultCategory = categories.find((c) => c.parentId !== null) || categories[0];
      setFormData({
        title: '',
        sku: `SKU-${Date.now().toString().slice(-6)}`,
        brand: '',
        categoryId: defaultCategory?.id || '',
        price: 99,
        originalPrice: undefined,
        stock: 25,
        description: '',
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
        ],
        thumbnail:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
        tags: ['new', 'featured'],
        specs: {},
        rating: 5.0,
        reviewCount: 1,
        featured: false,
      });
    }
    setErrors({});
  }, [initialProduct, categories, isOpen]);

  if (!isOpen) return null;

  const currentCategory = categories.find((c) => c.id === formData.categoryId);

  const handleFieldChange = (field: keyof Product, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear field error
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSpecChange = (key: string, val: string) => {
    setFormData((prev) => ({
      ...prev,
      specs: {
        ...(prev.specs || {}),
        [key]: val,
      },
    }));
  };

  const handleAddImage = () => {
    setFormData((prev) => ({
      ...prev,
      images: [...(prev.images || []), ''],
    }));
  };

  const handleImageChange = (index: number, val: string) => {
    const updated = [...(formData.images || [])];
    updated[index] = val;
    setFormData((prev) => ({
      ...prev,
      images: updated,
      thumbnail: updated[0] || '',
    }));
  };

  const handleRemoveImage = (index: number) => {
    const updated = (formData.images || []).filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      images: updated.length > 0 ? updated : [''],
      thumbnail: updated[0] || '',
    }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim().toLowerCase())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim().toLowerCase()],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: (prev.tags || []).filter((t) => t !== tagToRemove),
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title || formData.title.trim().length < 2) {
      newErrors.title = 'Title must be at least 2 characters.';
    }
    if (!formData.sku || formData.sku.trim().length < 3) {
      newErrors.sku = 'SKU must be at least 3 alphanumeric characters.';
    }
    if (!formData.brand || formData.brand.trim().length === 0) {
      newErrors.brand = 'Brand is required.';
    }
    if (!formData.categoryId) {
      newErrors.categoryId = 'Category selection is required.';
    }
    if (!formData.price || formData.price <= 0) {
      newErrors.price = 'Price must be greater than $0.';
    }
    if (!formData.description || formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters.';
    }
    if (!formData.images || formData.images.length === 0 || !formData.images[0]) {
      newErrors.images = 'At least one valid image URL is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const cleanImages = (formData.images || []).filter((img) => img.trim().length > 0);
      await onSubmit({
        ...formData,
        images: cleanImages,
        thumbnail: cleanImages[0] || formData.thumbnail,
      });
      onClose();
    } catch (err: any) {
      setErrors({ form: err.message || 'Failed to save product.' });
    }
  };

  return (
    <div
      id="product-form-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="product-form-modal"
        className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200 relative my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
              <Package className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">
                {initialProduct ? 'Edit Catalog Product' : 'Add New Product to Catalog'}
              </h3>
              <p className="text-xs text-slate-500">
                Data is validated server-side and automatically indexed for sub-millisecond retrieval.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Error Notice */}
        {errors.form && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {errors.form}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
          {/* Title & SKU */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Product Title *</label>
              <input
                type="text"
                value={formData.title || ''}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                placeholder="e.g. Sony WH-1000XM5 Wireless ANC"
                className="mt-1 w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
              {errors.title && <span className="text-[10px] text-rose-600 font-medium">{errors.title}</span>}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">SKU Identifier *</label>
              <input
                type="text"
                value={formData.sku || ''}
                onChange={(e) => handleFieldChange('sku', e.target.value.toUpperCase())}
                placeholder="SNY-WH5-001"
                className="mt-1 w-full px-3 py-2 text-xs font-mono uppercase border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
              {errors.sku && <span className="text-[10px] text-rose-600 font-medium">{errors.sku}</span>}
            </div>
          </div>

          {/* Brand & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700">Brand Name *</label>
              <input
                type="text"
                value={formData.brand || ''}
                onChange={(e) => handleFieldChange('brand', e.target.value)}
                placeholder="Apple, Sony, Patagonia..."
                className="mt-1 w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
              {errors.brand && <span className="text-[10px] text-rose-600 font-medium">{errors.brand}</span>}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Category *</label>
              <select
                value={formData.categoryId || ''}
                onChange={(e) => handleFieldChange('categoryId', e.target.value)}
                className="mt-1 w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              >
                <option value="" disabled>Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.parentId ? `↳ ${c.name}` : c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <span className="text-[10px] text-rose-600 font-medium">{errors.categoryId}</span>
              )}
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price ?? ''}
                onChange={(e) => handleFieldChange('price', Number(e.target.value))}
                placeholder="299.99"
                className="mt-1 w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
              {errors.price && <span className="text-[10px] text-rose-600 font-medium">{errors.price}</span>}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Original Price ($) (Optional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.originalPrice ?? ''}
                onChange={(e) =>
                  handleFieldChange('originalPrice', e.target.value ? Number(e.target.value) : undefined)
                }
                placeholder="349.99"
                className="mt-1 w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Inventory Stock Units *</label>
              <input
                type="number"
                min="0"
                value={formData.stock ?? ''}
                onChange={(e) => handleFieldChange('stock', Number(e.target.value))}
                placeholder="25"
                className="mt-1 w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-slate-700">Detailed Description *</label>
            <textarea
              rows={3}
              value={formData.description || ''}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="High-fidelity acoustics engineered with custom drivers..."
              className="mt-1 w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
            />
            {errors.description && (
              <span className="text-[10px] text-rose-600 font-medium">{errors.description}</span>
            )}
          </div>

          {/* Dynamic Specifications according to Category Attribute Definitions */}
          {currentCategory && currentCategory.attributeDefinitions.length > 0 && (
            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>{currentCategory.name} Specification Model</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentCategory.attributeDefinitions.map((attr) => {
                  const currentValue = formData.specs?.[attr.key] || '';

                  if (attr.type === 'select' && attr.options) {
                    return (
                      <div key={attr.key}>
                        <label className="text-[11px] font-semibold text-slate-700">
                          {attr.name} {attr.required && '*'}
                        </label>
                        <select
                          value={String(currentValue)}
                          onChange={(e) => handleSpecChange(attr.key, e.target.value)}
                          className="mt-1 w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-600"
                        >
                          <option value="">Select {attr.name}</option>
                          {attr.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  return (
                    <div key={attr.key}>
                      <label className="text-[11px] font-semibold text-slate-700">
                        {attr.name} {attr.required && '*'}
                      </label>
                      <input
                        type="text"
                        value={String(currentValue)}
                        onChange={(e) => handleSpecChange(attr.key, e.target.value)}
                        placeholder={`e.g. 16GB, Titanium, etc.`}
                        className="mt-1 w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-600"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Image URLs */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">Product Images (URLs) *</label>
              <button
                type="button"
                onClick={handleAddImage}
                className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="w-3 h-3" />
                <span>Add Image URL</span>
              </button>
            </div>

            <div className="space-y-2">
              {(formData.images || ['']).map((imgUrl, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center">
                    {imgUrl ? (
                      <img src={imgUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                  <input
                    type="url"
                    value={imgUrl}
                    onChange={(e) => handleImageChange(idx, e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                  />
                  {(formData.images || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {errors.images && <span className="text-[10px] text-rose-600 font-medium">{errors.images}</span>}
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs font-bold text-slate-700">Search Tags</label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add tag and press Enter..."
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Add
              </button>
            </div>

            {formData.tags && formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full"
                  >
                    <span>#{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-rose-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              id="btn-save-product-submit"
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-xl shadow-md transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Indexing Product...' : 'Save & Index Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
