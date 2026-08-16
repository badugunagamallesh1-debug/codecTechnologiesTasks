import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  FilterState,
  Product,
  CategoryTreeNode,
  FacetResult,
  QueryExecutionPlan,
  CartItem,
  SortOption,
  Category,
} from './types/catalog';
import { api } from './services/api';
import { Header } from './components/Header';
import { CategoryNav } from './components/CategoryNav';
import { FilterSidebar } from './components/FilterSidebar';
import { ProductCard } from './components/ProductCard';
import { Pagination } from './components/Pagination';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductFormModal } from './components/ProductFormModal';
import { QueryPlannerModal } from './components/QueryPlannerModal';
import { ApiExplorerModal } from './components/ApiExplorerModal';
import { CartDrawer } from './components/CartDrawer';
import { ToastContainer, ToastMessage } from './components/Toast';
import {
  ArrowUpDown,
  Search,
  PackageX,
  SlidersHorizontal,
  Sparkles,
  RefreshCw,
  Plus,
  Layers,
  ChevronDown,
} from 'lucide-react';

export default function App() {
  // --- STATE: Filters & Query ---
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    categoryId: undefined,
    categorySlug: undefined,
    includeSubcategories: true,
    brands: [],
    minPrice: undefined,
    maxPrice: undefined,
    minRating: undefined,
    inStockOnly: false,
    stockStatuses: [],
    tags: [],
    specs: {},
    sort: 'relevance',
    page: 1,
    limit: 12,
  });

  // --- STATE: Catalog Data ---
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryTree, setCategoryTree] = useState<CategoryTreeNode[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [facets, setFacets] = useState<FacetResult | null>(null);
  const [executionPlan, setExecutionPlan] = useState<QueryExecutionPlan | null>(null);
  const [paginationInfo, setPaginationInfo] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });

  // --- STATE: UI Controls ---
  const [isLoading, setIsLoading] = useState(true);
  const [isResettingSeed, setIsResettingSeed] = useState(false);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // --- STATE: Modals & Drawers ---
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isQueryPlannerOpen, setIsQueryPlannerOpen] = useState(false);
  const [isApiExplorerOpen, setIsApiExplorerOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // --- STATE: Cart & Toasts ---
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('nexus_catalog_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync cart to local storage
  useEffect(() => {
    try {
      localStorage.setItem('nexus_catalog_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
  }, [cartItems]);

  // --- Initial Data Load (Categories & Tree) ---
  const loadInitialHierarchy = useCallback(async () => {
    try {
      const [treeData, allCats] = await Promise.all([
        api.getCategoriesTree(),
        api.getCategories(),
      ]);
      setCategoryTree(treeData);
      setCategories(allCats);
    } catch (err) {
      console.error('Failed to load category taxonomy', err);
    }
  }, []);

  useEffect(() => {
    loadInitialHierarchy();
  }, [loadInitialHierarchy]);

  // --- Fetch Products & Facets on Filter change ---
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchCatalogData = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setIsLoading(true);
    try {
      const [productsRes, facetsRes] = await Promise.all([
        api.getProducts(filters, signal),
        api.getFacets(filters, signal),
      ]);

      setProducts(productsRes.data);
      setPaginationInfo({
        total: productsRes.pagination.total,
        page: productsRes.pagination.page,
        limit: productsRes.pagination.limit,
        totalPages: productsRes.pagination.totalPages,
      });
      setExecutionPlan(productsRes.executionPlan);
      setFacets(facetsRes);

      // Resolve breadcrumb trail for selected category
      if (filters.categoryId) {
        const buildBreadcrumbs = (catId: string) => {
          const crumbs: { id: string; name: string; slug: string }[] = [];
          let current: Category | undefined = categories.find((c) => c.id === catId);
          while (current) {
            crumbs.unshift({ id: current.id, name: current.name, slug: current.slug });
            current = categories.find((c) => c.id === current?.parentId);
          }
          return crumbs;
        };
        setBreadcrumbs(buildBreadcrumbs(filters.categoryId));
      } else {
        setBreadcrumbs([]);
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Catalog query failed', err);
        addToast('error', 'Query Failed', err.message || 'Unable to retrieve products.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [filters, categories]);

  useEffect(() => {
    fetchCatalogData();
  }, [fetchCatalogData]);

  // --- Handlers: Filters ---
  const handleFilterUpdate = (updates: Partial<FilterState>) => {
    setFilters((prev) => ({
      ...prev,
      ...updates,
      page: updates.page ?? (updates.page === undefined && Object.keys(updates).length > 0 ? 1 : prev.page),
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      categoryId: undefined,
      categorySlug: undefined,
      includeSubcategories: true,
      brands: [],
      minPrice: undefined,
      maxPrice: undefined,
      minRating: undefined,
      inStockOnly: false,
      stockStatuses: [],
      tags: [],
      specs: {},
      sort: 'relevance',
      page: 1,
      limit: 12,
    });
    addToast('info', 'Filters Cleared', 'Catalog reset to all products.');
  };

  // --- Handlers: Cart ---
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    addToast('success', 'Added to Cart', `${product.title} has been added.`);
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleCheckout = () => {
    setCartItems([]);
    setIsCartOpen(false);
    addToast(
      'success',
      'Order Dispatched!',
      'Thank you for your order. Inventory allocated through REST API.'
    );
  };

  // --- Handlers: Product CRUD ---
  const handleOpenAddProduct = () => {
    setProductToEdit(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    setProductToEdit(product);
    setIsFormModalOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product from the indexed catalog?')) {
      try {
        await api.deleteProduct(id);
        addToast('success', 'Product Deleted', 'Item removed and indexes synchronized.');
        fetchCatalogData();
        loadInitialHierarchy();
      } catch (err: any) {
        addToast('error', 'Deletion Failed', err.message);
      }
    }
  };

  const handleSaveProduct = async (productData: Partial<Product>) => {
    setIsSubmittingProduct(true);
    try {
      if (productToEdit) {
        await api.updateProduct(productToEdit.id, productData);
        addToast('success', 'Product Updated', `${productData.title} re-indexed successfully.`);
      } else {
        await api.createProduct(productData);
        addToast('success', 'Product Created', `${productData.title} is now indexed & searchable.`);
      }
      fetchCatalogData();
      loadInitialHierarchy();
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  // --- Handlers: System Seed Reset ---
  const handleResetSeed = async () => {
    setIsResettingSeed(true);
    try {
      await api.resetSeed();
      await loadInitialHierarchy();
      handleResetFilters();
      addToast(
        'success',
        'Database Reset',
        'Catalog database and secondary indexes reloaded to default seed state.'
      );
    } catch (err: any) {
      addToast('error', 'Reset Failed', err.message);
    } finally {
      setIsResettingSeed(false);
    }
  };

  return (
    <div id="nexus-catalog-app" className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased">
      {/* Toast Notification Layer */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Top Application Header */}
      <Header
        searchQuery={filters.search}
        onSearchChange={(search) => handleFilterUpdate({ search, page: 1 })}
        executionPlan={executionPlan}
        onOpenQueryPlanner={() => setIsQueryPlannerOpen(true)}
        onOpenApiExplorer={() => setIsApiExplorerOpen(true)}
        onOpenAddProduct={handleOpenAddProduct}
        onResetSeed={handleResetSeed}
        onToggleCart={() => setIsCartOpen(true)}
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isResettingSeed={isResettingSeed}
      />

      {/* Category Horizontal Navigation & Breadcrumbs */}
      <CategoryNav
        categoryTree={categoryTree}
        selectedCategoryId={filters.categoryId}
        onSelectCategory={(categoryId) =>
          handleFilterUpdate({
            categoryId,
            categorySlug: undefined,
            specs: {},
            page: 1,
          })
        }
        breadcrumbs={breadcrumbs}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block lg:col-span-1 sticky top-22">
            <FilterSidebar
              filters={filters}
              facets={facets}
              categoryTree={categoryTree}
              onFilterChange={handleFilterUpdate}
              onResetFilters={handleResetFilters}
              isLoading={isLoading}
            />
          </div>

          {/* Mobile Filter Drawer Toggle */}
          <div className="lg:hidden flex items-center justify-between bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="flex items-center gap-2 text-xs font-bold text-slate-800"
            >
              <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
              <span>Filter Catalog Products</span>
              {facets && (
                <span className="text-[11px] font-normal text-slate-500">
                  ({paginationInfo.total} items)
                </span>
              )}
            </button>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${
                mobileFilterOpen ? 'rotate-180' : ''
              }`}
            />
          </div>

          {/* Mobile Filter Collapsible Area */}
          {mobileFilterOpen && (
            <div className="lg:hidden col-span-1 animate-in slide-in-from-top-4 duration-200">
              <FilterSidebar
                filters={filters}
                facets={facets}
                categoryTree={categoryTree}
                onFilterChange={handleFilterUpdate}
                onResetFilters={handleResetFilters}
                isLoading={isLoading}
              />
            </div>
          )}

          {/* Product Catalog Grid / List Section */}
          <section className="lg:col-span-3 flex flex-col gap-5">
            {/* Top Toolbar: Results count, Active search badge, Sort dropdown */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-900">
                  {paginationInfo.total} Products Found
                </span>

                {filters.search && (
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 font-semibold px-2.5 py-0.5 rounded-lg border border-indigo-200">
                    <Search className="w-3 h-3" />
                    <span>&quot;{filters.search}&quot;</span>
                  </span>
                )}

                {executionPlan && (
                  <span className="text-[11px] text-slate-500 font-mono hidden sm:inline-block">
                    Indexed seek in {executionPlan.executionTimeMs.toFixed(1)}ms
                  </span>
                )}
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-2 shrink-0">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-semibold text-slate-500">Sort:</span>
                <select
                  id="select-sort-options"
                  value={filters.sort}
                  onChange={(e) =>
                    handleFilterUpdate({ sort: e.target.value as SortOption, page: 1 })
                  }
                  className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-slate-900 cursor-pointer"
                >
                  <option value="relevance">Most Relevant (Indexed Scoring)</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating_desc">Customer Rating (Highest)</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="popularity_desc">Popularity & Reviews</option>
                </select>
              </div>
            </div>

            {/* Product Cards Container */}
            {isLoading ? (
              /* Loading Skeletons */
              <div
                className={`grid gap-5 ${
                  viewMode === 'grid'
                    ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                    : 'grid-cols-1'
                }`}
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse"
                  >
                    <div className="w-full aspect-4/3 bg-slate-200 rounded-xl" />
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-5 bg-slate-200 rounded w-4/5" />
                    <div className="h-4 bg-slate-200 rounded w-1/2" />
                    <div className="h-8 bg-slate-200 rounded mt-4" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              /* Empty Search Results Fallback */
              <div
                id="empty-catalog-state"
                className="bg-white rounded-3xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-4 my-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <PackageX className="w-8 h-8" />
                </div>
                <div className="max-w-md space-y-1">
                  <h3 className="font-bold text-lg text-slate-900">No matching products found</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    We couldn&apos;t find any items matching your current filters or query criteria. Try
                    loosening price constraints, changing categories, or clearing active filters.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors"
                  >
                    Clear All Filters
                  </button>
                  <button
                    onClick={handleOpenAddProduct}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Custom Product</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Rendered Products */
              <div
                id="product-catalog-grid"
                className={`grid gap-5 ${
                  viewMode === 'grid'
                    ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                    : 'grid-cols-1'
                }`}
              >
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    viewMode={viewMode}
                    onQuickView={(p) => setSelectedProductForDetail(p)}
                    onEdit={handleOpenEditProduct}
                    onDelete={handleDeleteProduct}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {!isLoading && paginationInfo.totalPages > 1 && (
              <Pagination
                currentPage={paginationInfo.page}
                totalPages={paginationInfo.totalPages}
                totalItems={paginationInfo.total}
                pageSize={paginationInfo.limit}
                onPageChange={(page) => handleFilterUpdate({ page })}
                onPageSizeChange={(limit) => handleFilterUpdate({ limit, page: 1 })}
              />
            )}
          </section>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span className="font-semibold text-slate-800">
              Nexus E-Commerce Catalog Architecture
            </span>
            <span className="text-slate-300">|</span>
            <span>Modular Node.js / Express Services + High-Performance Secondary Indexing</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsApiExplorerOpen(true)}
              className="hover:text-indigo-600 font-medium transition-colors"
            >
              Interactive REST API Sandbox
            </button>
            <button
              onClick={() => setIsQueryPlannerOpen(true)}
              className="hover:text-indigo-600 font-medium transition-colors"
            >
              Query Plan Explainer
            </button>
            <button
              onClick={handleResetSeed}
              className="hover:text-indigo-600 font-medium transition-colors"
            >
              Reset Seed Data
            </button>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. Product Detail Modal */}
      <ProductDetailModal
        product={selectedProductForDetail}
        onClose={() => setSelectedProductForDetail(null)}
        onAddToCart={handleAddToCart}
      />

      {/* 2. Product Form Modal (Create / Edit) */}
      <ProductFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setProductToEdit(null);
        }}
        onSubmit={handleSaveProduct}
        initialProduct={productToEdit}
        categories={categories}
        isSubmitting={isSubmittingProduct}
      />

      {/* 3. Query Planner & Index Diagnostics Modal */}
      <QueryPlannerModal
        isOpen={isQueryPlannerOpen}
        onClose={() => setIsQueryPlannerOpen(false)}
        currentPlan={executionPlan}
        activeFilters={filters}
      />

      {/* 4. REST API Explorer Sandbox Modal */}
      <ApiExplorerModal
        isOpen={isApiExplorerOpen}
        onClose={() => setIsApiExplorerOpen(false)}
      />

      {/* 5. Cart Slide-Over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
