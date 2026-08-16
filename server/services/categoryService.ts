import { Category, CategoryTreeNode } from '../models/category';
import { categoryRepository } from '../repositories/categoryRepository';

export class CategoryService {
  public getAllCategories(): Category[] {
    return categoryRepository.findAll();
  }

  public getCategoryTree(): CategoryTreeNode[] {
    return categoryRepository.getCategoryTree();
  }

  public getCategoryById(id: string): Category | undefined {
    return categoryRepository.findById(id);
  }

  public getCategoryBySlug(slug: string): Category | undefined {
    return categoryRepository.findBySlug(slug);
  }

  public getSubcategoryIds(categoryId: string): string[] {
    return categoryRepository.getSubcategoryIds(categoryId);
  }

  public getBreadcrumbs(categoryId: string) {
    return categoryRepository.getBreadcrumbs(categoryId);
  }

  public createCategory(data: Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'productCount'>): Category {
    const id = `cat_${data.slug.replace(/-/g, '_')}_${Date.now().toString(36)}`;
    const newCategory: Category = {
      ...data,
      id,
      productCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return categoryRepository.create(newCategory);
  }

  public updateCategory(id: string, updates: Partial<Category>): Category | null {
    return categoryRepository.update(id, updates);
  }

  public deleteCategory(id: string): boolean {
    return categoryRepository.delete(id);
  }
}

export const categoryService = new CategoryService();
