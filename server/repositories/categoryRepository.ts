import { Category, CategoryTreeNode } from '../models/category';
import { db } from '../db/database';

export class CategoryRepository {
  public findAll(): Category[] {
    return db.getAllCategories();
  }

  public findById(id: string): Category | undefined {
    return db.getCategoryById(id);
  }

  public findBySlug(slug: string): Category | undefined {
    return db.getCategoryBySlug(slug);
  }

  public getCategoryTree(): CategoryTreeNode[] {
    const categories = db.getAllCategories();
    const map = new Map<string, CategoryTreeNode>();

    categories.forEach((cat) => {
      map.set(cat.id, {
        ...cat,
        children: [],
        level: 0,
        path: [cat.name],
      });
    });

    const roots: CategoryTreeNode[] = [];

    categories.forEach((cat) => {
      const node = map.get(cat.id)!;
      if (cat.parentId && map.has(cat.parentId)) {
        const parent = map.get(cat.parentId)!;
        node.level = parent.level + 1;
        node.path = [...parent.path, cat.name];
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  public getSubcategoryIds(categoryId: string): string[] {
    const ids = [categoryId];
    const categories = db.getAllCategories();

    const findChildren = (parentId: string) => {
      const children = categories.filter((c) => c.parentId === parentId);
      for (const child of children) {
        ids.push(child.id);
        findChildren(child.id);
      }
    };

    findChildren(categoryId);
    return ids;
  }

  public getBreadcrumbs(categoryId: string): { id: string; name: string; slug: string }[] {
    const crumbs: { id: string; name: string; slug: string }[] = [];
    let currentId: string | null = categoryId;

    while (currentId) {
      const cat = db.getCategoryById(currentId);
      if (!cat) break;
      crumbs.unshift({ id: cat.id, name: cat.name, slug: cat.slug });
      currentId = cat.parentId;
    }

    return crumbs;
  }

  public create(category: Category): Category {
    return db.addCategory(category);
  }

  public update(id: string, updates: Partial<Category>): Category | null {
    return db.updateCategory(id, updates);
  }

  public delete(id: string): boolean {
    return db.deleteCategory(id);
  }
}

export const categoryRepository = new CategoryRepository();
