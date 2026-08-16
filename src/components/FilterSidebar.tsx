import React, { useState } from 'react';
import {
  Filter,
  RotateCcw,
  Star,
  ChevronDown,
  ChevronRight,
  Search,
  Check,
  Tag,
  Sliders,
  DollarSign,
  Package,
} from 'lucide-react';
import {
  CategoryTreeNode,
  FacetResult,
  FilterState,
  StockStatus,
} from '../types/catalog';

interface FilterSidebarProps {
  filters: FilterState;
  facets: FacetResult | null;
  categoryTree: CategoryTreeNode[];
  onFilterChange: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  isLoading: boolean;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  facets,
  categoryTree,
  onFilterChange,
  onResetFilters,
  isLoading,
}) => {
  const [brandSearch, setBrandSearch] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    cat_electronics: true,
    cat_fashion: true,
    cat_home: true,
  });

  const toggleCategoryExpand = (catId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const handleCategorySelect = (categoryId?: string) => {
    onFilterChange({
      categoryId,
      categorySlug: undefined,
      specs: {}, // Reset dynamic specs when changing category
      page: 1,
    });
  };

  const handleBrandToggle = (brand: string) => {
    const current = filters.brands || [];
    const exists = current.includes(brand);
    const updated = exists ? current.filter((b) => b !== brand) : [...current, brand];
    onFilterChange({ brands: updated, page: 1 });
  };

  const handleStockStatusToggle = (status: StockStatus) => {
    const current = filters.stockStatuses || [];
    const exists = current.includes(status);
    const updated = exists ? current.filter((s) => s !== status) : [...current, status];
    onFilterChange({ stockStatuses: updated, page: 1 });
  };

  const handleSpecToggle = (specKey: string, val: string) => {
    const currentSpecs = { ...(filters.specs || {}) };
    const currentVals = currentSpecs[specKey] || [];
    const exists = currentVals.includes(val);
    const updatedVals = exists
      ? currentVals.filter((v) => v !== val)
      : [...currentVals, val];

    if (updatedVals.length === 0) {
      delete currentSpecs[specKey];
    } else {
      currentSpecs[specKey] = updatedVals;
    }

    onFilterChange({ specs: currentSpecs, page: 1 });
  };

  // Filtered brand list based on quick search
  const filteredBrands = (facets?.brands || []).filter((b) =>
    b.value.toLowerCase().includes(brandSearch.toLowerCase())
  );

  // Active filter count calculation
  const specFilterCount = Object.values(filters.specs || {}).reduce(
    (acc: number, curr: string[]) => acc + (Array.isArray(curr) ? curr.length : 0),
    0
  );

  const activeFilterCount =
    (filters.brands?.length || 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    (filters.minRating ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.stockStatuses?.length || 0) +
    specFilterCount;

  return (
    <aside
      id="product-filter-sidebar"
      className="w-full bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-6"
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-slate-700" />
          <h3 className="font-bold text-sm text-slate-900">Filters</h3>
          {activeFilterCount > 0 && (
            <span
              id="active-filters-badge"
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100"
            >
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            id="btn-clear-all-filters"
            onClick={onResetFilters}
            className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* 1. Category Tree Filter */}
      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Category Hierarchy
        </span>
        <div className="space-y-1">
          <button
            onClick={() => handleCategorySelect(undefined)}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !filters.categoryId
                ? 'bg-slate-900 text-white font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>All Categories</span>
          </button>

          {categoryTree.map((root) => {
            const isSelected = filters.categoryId === root.id;
            const isExpanded = expandedCategories[root.id] ?? true;
            const hasChildren = root.children && root.children.length > 0;

            return (
              <div key={root.id} className="space-y-1">
                <div
                  onClick={() => handleCategorySelect(root.id)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    {hasChildren && (
                      <button
                        onClick={(e) => toggleCategoryExpand(root.id, e)}
                        className="p-0.5 hover:bg-black/10 rounded-sm text-slate-400"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <span className="truncate">{root.name}</span>
                  </div>
                  {root.productCount !== undefined && (
                    <span
                      className={`text-[10px] ${
                        isSelected ? 'text-white/80' : 'text-slate-400'
                      }`}
                    >
                      {root.productCount}
                    </span>
                  )}
                </div>

                {/* Subcategories */}
                {hasChildren && isExpanded && (
                  <div className="pl-5 space-y-1 border-l-2 border-slate-100 ml-3.5 my-1">
                    {root.children.map((sub) => {
                      const isSubSelected = filters.categoryId === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => handleCategorySelect(sub.id)}
                          className={`w-full flex items-center justify-between px-2 py-1 rounded-md text-xs transition-colors ${
                            isSubSelected
                              ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{sub.name}</span>
                          {sub.productCount !== undefined && (
                            <span className="text-[10px] text-slate-400">
                              {sub.productCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Include Subcategories Toggle */}
        {filters.categoryId && (
          <label className="flex items-center gap-2 mt-2 px-1 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              id="chk-include-subcategories"
              checked={filters.includeSubcategories}
              onChange={(e) =>
                onFilterChange({ includeSubcategories: e.target.checked, page: 1 })
              }
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
            />
            <span>Include Subcategories in Search</span>
          </label>
        )}
      </div>

      <div className="h-px bg-slate-100" />

      {/* 2. Price Range Filter */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Price Range ($)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-slate-500">Min Price</label>
            <div className="relative mt-1">
              <span className="absolute left-2.5 top-1.5 text-xs text-slate-400">$</span>
              <input
                type="number"
                id="input-min-price"
                value={filters.minPrice ?? ''}
                onChange={(e) =>
                  onFilterChange({
                    minPrice: e.target.value ? Number(e.target.value) : undefined,
                    page: 1,
                  })
                }
                placeholder="0"
                min={0}
                className="w-full pl-6 pr-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Max Price</label>
            <div className="relative mt-1">
              <span className="absolute left-2.5 top-1.5 text-xs text-slate-400">$</span>
              <input
                type="number"
                id="input-max-price"
                value={filters.maxPrice ?? ''}
                onChange={(e) =>
                  onFilterChange({
                    maxPrice: e.target.value ? Number(e.target.value) : undefined,
                    page: 1,
                  })
                }
                placeholder="5000"
                min={0}
                className="w-full pl-6 pr-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Quick price presets */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {[
            { label: 'Under $500', min: undefined, max: 500 },
            { label: '$500 - $1,500', min: 500, max: 1500 },
            { label: '$1,500+', min: 1500, max: undefined },
          ].map((preset, i) => (
            <button
              key={i}
              onClick={() =>
                onFilterChange({
                  minPrice: preset.min,
                  maxPrice: preset.max,
                  page: 1,
                })
              }
              className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* 3. Brands Multi-Select with Quick Search */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Brands
          </span>
          {filters.brands.length > 0 && (
            <button
              onClick={() => onFilterChange({ brands: [], page: 1 })}
              className="text-[11px] text-slate-500 hover:text-slate-900"
            >
              Clear
            </button>
          )}
        </div>

        {/* Brand Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
          <input
            type="text"
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            placeholder="Search brands..."
            className="w-full pl-8 pr-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-900"
          />
        </div>

        {/* Brand Checklist */}
        <div className="max-h-40 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
          {filteredBrands.map((b) => {
            const isChecked = filters.brands.includes(b.value);
            return (
              <label
                key={b.value}
                id={`brand-filter-${b.value.toLowerCase().replace(/\s+/g, '-')}`}
                className="flex items-center justify-between p-1 rounded-md hover:bg-slate-50 text-xs cursor-pointer select-none"
              >
                <div className="flex items-center gap-2 truncate">
                  <div
                    className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${
                      isChecked
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="truncate text-slate-700">{b.value}</span>
                </div>
                <span className="text-[10px] text-slate-400 ml-2">{b.count}</span>
              </label>
            );
          })}
          {filteredBrands.length === 0 && (
            <p className="text-xs text-slate-400 italic py-2 text-center">
              No brands matching
            </p>
          )}
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* 4. Rating Filter */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Customer Rating
        </span>
        <div className="space-y-1">
          {[4, 3, 2, 1].map((stars) => {
            const isSelected = filters.minRating === stars;
            const dist = facets?.ratingDistribution.find((r) => r.rating === stars);
            return (
              <button
                key={stars}
                id={`filter-rating-${stars}`}
                onClick={() =>
                  onFilterChange({
                    minRating: isSelected ? undefined : stars,
                    page: 1,
                  })
                }
                className={`w-full flex items-center justify-between px-2 py-1 rounded-md text-xs transition-colors ${
                  isSelected
                    ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200 fill-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-slate-600">& Up</span>
                </div>
                {dist && <span className="text-[10px] text-slate-400">{dist.count}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* 5. Stock Status & Availability */}
      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Availability
        </span>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              id="chk-in-stock-only"
              checked={filters.inStockOnly || false}
              onChange={(e) =>
                onFilterChange({ inStockOnly: e.target.checked, page: 1 })
              }
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
            />
            <span>In Stock Only</span>
          </label>

          {[
            { key: 'in_stock' as StockStatus, label: 'In Stock', color: 'text-emerald-600' },
            { key: 'low_stock' as StockStatus, label: 'Low Stock (<10)', color: 'text-amber-600' },
            { key: 'out_of_stock' as StockStatus, label: 'Backorder', color: 'text-rose-600' },
          ].map((item) => {
            const isChecked = filters.stockStatuses?.includes(item.key);
            const count =
              facets?.stockDistribution.find((s) => s.status === item.key)?.count || 0;
            return (
              <label
                key={item.key}
                className="flex items-center justify-between text-xs text-slate-600 cursor-pointer select-none py-0.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleStockStatusToggle(item.key)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                  />
                  <span>{item.label}</span>
                </div>
                <span className="text-[10px] text-slate-400">{count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. Category Dynamic Specification Facets */}
      {facets && facets.dynamicSpecs && Object.keys(facets.dynamicSpecs).length > 0 && (
        <>
          <div className="h-px bg-slate-100" />
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Tag className="w-3.5 h-3.5" />
              <span>Category Specs</span>
            </div>

            {Object.entries(facets.dynamicSpecs).map(([specKey, options]) => {
              const opts = options as { value: string; count: number }[];
              if (!opts || !Array.isArray(opts) || opts.length === 0) return null;
              const formattedName =
                specKey.charAt(0).toUpperCase() +
                specKey.slice(1).replace(/([A-Z])/g, ' $1');

              return (
                <div key={specKey} className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-700 capitalize">
                    {formattedName}
                  </span>
                  <div className="max-h-32 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    {opts.map((opt) => {
                      const isChecked = (filters.specs?.[specKey] || []).includes(
                        opt.value
                      );
                      return (
                        <label
                          key={opt.value}
                          className="flex items-center justify-between text-xs text-slate-600 hover:text-slate-900 cursor-pointer select-none py-0.5"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleSpecToggle(specKey, opt.value)}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                            />
                            <span className="truncate">{opt.value}</span>
                          </div>
                          <span className="text-[10px] text-slate-400">{opt.count}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}

          </div>
        </>
      )}
    </aside>
  );
};
