import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

// Every error ends here and is returned with the same JSON shape:
// { "error": { "message": "...", "details": [...] } }
export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: { message: err.message, details: err.details } });
  }

  // Body with broken JSON (thrown by express.json())
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: { message: 'Invalid JSON body' } });
  }

  console.error(err);
  return res.status(500).json({ error: { message: 'Internal server error' } });
}

export function notFoundMiddleware(_req: Request, res: Response) {
  res.status(404).json({ error: { message: 'Route not found' } });
}
