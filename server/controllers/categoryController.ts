import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/categoryService';

export class CategoryController {
  public getAllCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = categoryService.getAllCategories();
      res.json({
        status: 200,
        data: categories,
      });
    } catch (err) {
      next(err);
    }
  }

  public getCategoryTree(req: Request, res: Response, next: NextFunction) {
    try {
      const tree = categoryService.getCategoryTree();
      res.json({
        status: 200,
        data: tree,
      });
    } catch (err) {
      next(err);
    }
  }

  public getCategoryByIdOrSlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      let category = categoryService.getCategoryById(id);
      if (!category) {
        category = categoryService.getCategoryBySlug(id);
      }

      if (!category) {
        return res.status(404).json({
          status: 404,
          title: 'Not Found',
          detail: `Category "${id}" was not found.`,
        });
      }

      const breadcrumbs = categoryService.getBreadcrumbs(category.id);

      res.json({
        status: 200,
        data: {
          ...category,
          breadcrumbs,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  public createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const created = categoryService.createCategory(req.body);
      res.status(201).json({
        status: 201,
        message: 'Category created successfully',
        data: created,
      });
    } catch (err) {
      next(err);
    }
  }

  public updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updated = categoryService.updateCategory(id, req.body);
      if (!updated) {
        return res.status(404).json({
          status: 404,
          title: 'Not Found',
          detail: `Category "${id}" not found.`,
        });
      }
      res.json({
        status: 200,
        message: 'Category updated successfully',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  public deleteCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const deleted = categoryService.deleteCategory(id);
      if (!deleted) {
        return res.status(404).json({
          status: 404,
          title: 'Not Found',
          detail: `Category "${id}" not found.`,
        });
      }
      res.json({
        status: 200,
        message: 'Category deleted successfully',
        deletedId: id,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const categoryController = new CategoryController();
