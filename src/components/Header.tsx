import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  ShoppingBag,
  Plus,
  Terminal,
  Activity,
  RotateCcw,
  LayoutGrid,
  List,
  Layers,
  Sparkles,
} from 'lucide-react';
import { QueryExecutionPlan } from '../types/catalog';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  executionPlan: QueryExecutionPlan | null;
  onOpenQueryPlanner: () => void;
  onOpenApiExplorer: () => void;
  onOpenAddProduct: () => void;
  onResetSeed: () => void;
  onToggleCart: () => void;
  cartCount: number;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  isResettingSeed: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  executionPlan,
  onOpenQueryPlanner,
  onOpenApiExplorer,
  onOpenAddProduct,
  onResetSeed,
  onToggleCart,
  cartCount,
  viewMode,
  onViewModeChange,
  isResettingSeed,
}) => {
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync external search updates
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Keyboard shortcut listener ('/' to focus search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(localSearch);
  };

  const handleClear = () => {
    setLocalSearch('');
    onSearchChange('');
    inputRef.current?.focus();
  };

  const getScanBadgeStyle = (scanType?: string) => {
    switch (scanType) {
      case 'INDEX_SEEK':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'FULLTEXT_INDEX':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'INDEX_SCAN':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  return (
    <header
      id="main-header"
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm ring-1 ring-slate-900/10">
              <Layers className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">
                  NexusCatalog
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                  v2.4 Scaled
                </span>
              </div>
              <p className="text-[11px] text-slate-600 hidden sm:block">
                Indexed Node.js & Express REST Backend
              </p>
            </div>
          </div>

          {/* Center: Search Bar with token indexing */}
          <div className="flex-1 max-w-xl mx-2">
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-600 absolute left-3.5 pointer-events-none" />
                <input
                  ref={inputRef}
                  id="catalog-search-input"
                  type="text"
                  value={localSearch}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    // Debounce or sync when empty
                    if (e.target.value === '') {
                      onSearchChange('');
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onSearchChange(localSearch);
                    }
                  }}
                  placeholder="Search products by title, brand, specs, tags... (Press /)"
                  className="w-full pl-9.5 pr-20 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all placeholder:text-slate-600"
                />
                <div className="absolute right-2.5 flex items-center gap-1">
                  {localSearch && (
                    <button
                      type="button"
                      id="btn-clear-search"
                      onClick={handleClear}
                      className="p-1 text-slate-600 hover:text-slate-600 rounded-md hover:bg-slate-200 transition-colors"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    id="btn-submit-search"
                    className="px-2 py-1 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors"
                  >
                    Search
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Right Actions: Query Plan Pill, View Switcher, Admin Tools, Cart */}
          <div className="flex items-center gap-2">
            {/* Live Query Latency & Index Pill */}
            {executionPlan && (
              <button
                id="btn-query-plan-indicator"
                onClick={onOpenQueryPlanner}
                className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all hover:scale-102 ${getScanBadgeStyle(
                  executionPlan.scanType
                )}`}
                title="Click to view full Backend Query Execution Plan and Index Engine"
              >
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span className="font-semibold">{executionPlan.scanType}</span>
                <span className="text-[11px] opacity-75">
                  ({executionPlan.executionTimeMs.toFixed(1)}ms)
                </span>
              </button>
            )}

            {/* REST API Tester Tool */}
            <button
              id="btn-open-api-explorer"
              onClick={onOpenApiExplorer}
              className="p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200"
              title="Open Interactive REST API Sandbox"
            >
              <Terminal className="w-4 h-4" />
            </button>

            {/* Reset Seed Button */}
            <button
              id="btn-reset-seed-data"
              onClick={onResetSeed}
              disabled={isResettingSeed}
              className="p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200"
              title="Reset Database & Indexes to Seed Catalog"
            >
              <RotateCcw
                className={`w-4 h-4 ${isResettingSeed ? 'animate-spin text-indigo-600' : ''}`}
              />
            </button>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
              <button
                id="btn-view-grid"
                onClick={() => onViewModeChange('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                id="btn-view-list"
                onClick={() => onViewModeChange('list')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Add Product Modal Button */}
            <button
              id="btn-open-add-product"
              onClick={onOpenAddProduct}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>

            {/* Shopping Cart Drawer Trigger */}
            <button
              id="btn-open-cart-drawer"
              onClick={onToggleCart}
              className="relative p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              title="View Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span
                  id="cart-badge-count"
                  className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white font-bold text-[10px] rounded-full flex items-center justify-center shadow-xs animate-in zoom-in-50 duration-200"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
