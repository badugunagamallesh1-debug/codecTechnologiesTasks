import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/productService';
import { productIndexer } from '../db/indexer';

export class ProductController {
  public async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await productService.getProducts(req.query as any);
      res.json({
        status: 200,
        data: result.data,
        pagination: result.pagination,
        executionPlan: result.executionPlan,
      });
    } catch (err) {
      next(err);
    }
  }

  public async getProductByIdOrSlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      let product = productService.getProductById(id);
      if (!product) {
        product = productService.getProductBySlug(id);
      }

      if (!product) {
        return res.status(404).json({
          status: 404,
          title: 'Not Found',
          detail: `Product with identifier "${id}" does not exist in the catalog.`,
        });
      }

      res.json({
        status: 200,
        data: product,
      });
    } catch (err) {
      next(err);
    }
  }

  public async getFacets(req: Request, res: Response, next: NextFunction) {
    try {
      const facets = productService.getFacets(req.query as any);
      res.json({
        status: 200,
        data: facets,
      });
    } catch (err) {
      next(err);
    }
  }

  public async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const created = productService.createProduct(req.body);
      res.status(201).json({
        status: 201,
        message: 'Product created and indexed successfully',
        data: created,
      });
    } catch (err) {
      next(err);
    }
  }

  public async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updated = productService.updateProduct(id, req.body);
      res.json({
        status: 200,
        message: 'Product updated and re-indexed successfully',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  public async deleteProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      productService.deleteProduct(id);
      res.json({
        status: 200,
        message: 'Product successfully deleted and removed from indexes',
        deletedId: id,
      });
    } catch (err) {
      next(err);
    }
  }

  public async explainQuery(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await productService.getProducts(req.query as any);
      res.json({
        status: 200,
        executionPlan: result.executionPlan,
        indexStats: productIndexer.getIndexStats(),
      });
    } catch (err) {
      next(err);
    }
  }
}

export const productController = new ProductController();
