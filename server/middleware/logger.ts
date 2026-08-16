import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = performance.now();

  // Set header before headers are sent
  const originalWriteHead = res.writeHead;
  res.writeHead = function (this: Response, statusCode: number, ...args: any[]) {
    const duration = (performance.now() - start).toFixed(2);
    if (!res.headersSent) {
      res.setHeader('X-Response-Time-Ms', duration);
    }
    return (originalWriteHead as any).apply(this, [statusCode, ...args]);
  };

  res.on('finish', () => {
    const duration = (performance.now() - start).toFixed(2);
    console.log(`[API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });

  next();
}

