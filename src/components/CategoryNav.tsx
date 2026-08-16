import React from 'react';
import {
  ChevronRight,
  Laptop,
  Shirt,
  Armchair,
  Home,
  Monitor,
  Headphones,
  Watch,
  Shield,
  Footprints,
  Briefcase,
  Table,
  Coffee,
  Grid,
} from 'lucide-react';
import { CategoryTreeNode } from '../types/catalog';

interface CategoryNavProps {
  categoryTree: CategoryTreeNode[];
  selectedCategoryId?: string;
  onSelectCategory: (categoryId?: string) => void;
  breadcrumbs: { id: string; name: string; slug: string }[];
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  categoryTree,
  selectedCategoryId,
  onSelectCategory,
  breadcrumbs,
}) => {
  const getCategoryIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Laptop':
        return <Laptop className="w-4 h-4" />;
      case 'Shirt':
        return <Shirt className="w-4 h-4" />;
      case 'Armchair':
        return <Armchair className="w-4 h-4" />;
      case 'Monitor':
        return <Monitor className="w-3.5 h-3.5" />;
      case 'Headphones':
        return <Headphones className="w-3.5 h-3.5" />;
      case 'Watch':
        return <Watch className="w-3.5 h-3.5" />;
      case 'Shield':
        return <Shield className="w-3.5 h-3.5" />;
      case 'Footprints':
        return <Footprints className="w-3.5 h-3.5" />;
      case 'Briefcase':
        return <Briefcase className="w-3.5 h-3.5" />;
      case 'Table':
        return <Table className="w-3.5 h-3.5" />;
      case 'Coffee':
        return <Coffee className="w-3.5 h-3.5" />;
      default:
        return <Grid className="w-4 h-4" />;
    }
  };

  // Find currently active category in the tree
  const findCategoryInTree = (
    nodes: CategoryTreeNode[],
    id?: string
  ): CategoryTreeNode | undefined => {
    if (!id) return undefined;
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children && node.children.length > 0) {
        const found = findCategoryInTree(node.children, id);
        if (found) return found;
      }
    }
    return undefined;
  };

  const activeCategory = findCategoryInTree(categoryTree, selectedCategoryId);

  // Subcategories to show in sub-bar (if parent category or if current has siblings)
  const currentSubcategories = activeCategory?.children || [];

  return (
    <div id="category-navigation-bar" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Tier: All Root Categories */}
        <div className="flex items-center gap-2 overflow-x-auto py-2.5 no-scrollbar">
          <button
            id="nav-cat-all"
            onClick={() => onSelectCategory(undefined)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              !selectedCategoryId
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>All Catalog</span>
          </button>

          {categoryTree.map((rootCat) => {
            const isSelected =
              selectedCategoryId === rootCat.id ||
              rootCat.children.some((c) => c.id === selectedCategoryId);

            return (
              <button
                key={rootCat.id}
                id={`nav-cat-${rootCat.slug}`}
                onClick={() => onSelectCategory(rootCat.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
                }`}
              >
                {getCategoryIcon(rootCat.icon)}
                <span>{rootCat.name}</span>
                {rootCat.productCount !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {rootCat.productCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Tier: Breadcrumb Trail & Subcategory Chips */}
        {(breadcrumbs.length > 0 || currentSubcategories.length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-t border-slate-100 text-xs">
            {/* Breadcrumb path */}
            <div className="flex items-center gap-1.5 text-slate-500 overflow-x-auto">
              <button
                onClick={() => onSelectCategory(undefined)}
                className="hover:text-slate-900 font-medium transition-colors"
              >
                Home
              </button>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.id}>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <button
                    onClick={() => onSelectCategory(crumb.id)}
                    className={`hover:text-slate-900 transition-colors ${
                      idx === breadcrumbs.length - 1
                        ? 'font-semibold text-slate-900'
                        : 'font-medium'
                    }`}
                  >
                    {crumb.name}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {/* Subcategory Pills */}
            {currentSubcategories.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mr-1">
                  Subcategories:
                </span>
                {currentSubcategories.map((sub) => (
                  <button
                    key={sub.id}
                    id={`subcat-pill-${sub.slug}`}
                    onClick={() => onSelectCategory(sub.id)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      selectedCategoryId === sub.id
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {getCategoryIcon(sub.icon)}
                    <span>{sub.name}</span>
                    {sub.productCount !== undefined && (
                      <span className="text-[10px] text-slate-600">({sub.productCount})</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
