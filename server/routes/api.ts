import { Router } from 'express';
import { productController } from '../controllers/productController';
import { categoryController } from '../controllers/categoryController';
import { systemController } from '../controllers/systemController';
import { validateBody, validateQuery } from '../middleware/validation';
import {
  CreateProductSchema,
  UpdateProductSchema,
  CreateCategorySchema,
  QueryParamsSchema,
} from '../validators/schemas';

const router = Router();

// Products Endpoints
router.get(
  '/products',
  validateQuery(QueryParamsSchema),
  productController.getProducts.bind(productController)
);

router.get(
  '/products/:id',
  productController.getProductByIdOrSlug.bind(productController)
);

router.post(
  '/products',
  validateBody(CreateProductSchema),
  productController.createProduct.bind(productController)
);

router.put(
  '/products/:id',
  validateBody(UpdateProductSchema),
  productController.updateProduct.bind(productController)
);

router.delete(
  '/products/:id',
  productController.deleteProduct.bind(productController)
);

// Facets & Aggregations
router.get(
  '/facets',
  validateQuery(QueryParamsSchema),
  productController.getFacets.bind(productController)
);

// Query Explainer & Indexing Plan
router.get(
  '/explain',
  validateQuery(QueryParamsSchema),
  productController.explainQuery.bind(productController)
);

// Categories Endpoints
router.get(
  '/categories',
  categoryController.getAllCategories.bind(categoryController)
);

router.get(
  '/categories/tree',
  categoryController.getCategoryTree.bind(categoryController)
);

router.get(
  '/categories/:id',
  categoryController.getCategoryByIdOrSlug.bind(categoryController)
);

router.post(
  '/categories',
  validateBody(CreateCategorySchema),
  categoryController.createCategory.bind(categoryController)
);

router.put(
  '/categories/:id',
  categoryController.updateCategory.bind(categoryController)
);

router.delete(
  '/categories/:id',
  categoryController.deleteCategory.bind(categoryController)
);

// System & Metrics Endpoints
router.get('/health', systemController.getHealth.bind(systemController));
router.get('/metrics/indexes', systemController.getIndexMetrics.bind(systemController));
router.post('/system/reset-seed', systemController.resetSeed.bind(systemController));

export default router;
