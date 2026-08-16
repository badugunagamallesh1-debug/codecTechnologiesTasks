import { Request, Response } from 'express';
import { db } from '../db/database';
import { productIndexer } from '../db/indexer';

export class SystemController {
  public getHealth(req: Request, res: Response) {
    res.json({
      status: 200,
      service: 'e-commerce-catalog-service',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: {
        status: 'online',
        totalProducts: db.getAllProducts().length,
        totalCategories: db.getAllCategories().length,
      },
    });
  }

  public getIndexMetrics(req: Request, res: Response) {
    const stats = productIndexer.getIndexStats();
    res.json({
      status: 200,
      data: {
        indexes: stats,
        totalIndexes: stats.length,
        catalogSize: db.getAllProducts().length,
      },
    });
  }

  public resetSeed(req: Request, res: Response) {
    const result = db.resetToSeed();
    res.json({
      status: 200,
      message: 'Catalog database and secondary indexes successfully reset to baseline seed dataset.',
      data: result,
    });
  }
}

export const systemController = new SystemController();
