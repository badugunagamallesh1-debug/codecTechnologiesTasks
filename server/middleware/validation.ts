import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const issues = (err as any).issues || (err as any).errors || [];
        return res.status(400).json({
          status: 400,
          title: 'Validation Error',
          detail: 'One or more fields in the request body failed validation.',
          errors: issues.map((e: any) => ({
            field: Array.isArray(e.path) ? e.path.join('.') : String(e.path || ''),
            message: e.message,
            code: e.code,
          })),
        });
      }
      next(err);
    }
  };
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Extract specs.* dynamic filters before parsing
      const dynamicSpecs: Record<string, string | string[]> = {};
      Object.keys(req.query).forEach((key) => {
        if (key.startsWith('specs.')) {
          const specKey = key.replace('specs.', '');
          const val = req.query[key];
          if (typeof val === 'string') {
            dynamicSpecs[specKey] = val.includes(',') ? val.split(',').map((s) => s.trim()) : val;
          }
        }
      });

      const parsed: any = schema.parse(req.query);
      if (Object.keys(dynamicSpecs).length > 0) {
        parsed.specs = dynamicSpecs;
      }
      req.query = parsed as any;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const issues = (err as any).issues || (err as any).errors || [];
        return res.status(400).json({
          status: 400,
          title: 'Invalid Query Parameters',
          detail: 'One or more query parameters are invalid or out of allowed bounds.',
          errors: issues.map((e: any) => ({
            param: Array.isArray(e.path) ? e.path.join('.') : String(e.path || ''),
            message: e.message,
            code: e.code,
          })),
        });
      }
      next(err);
    }
  };
}

