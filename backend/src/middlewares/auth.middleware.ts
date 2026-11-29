import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

// Request with the logged user id, filled by authMiddleware
export interface AuthRequest extends Request {
  userId?: number;
}

export function authMiddleware(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication token is missing'));
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    req.userId = Number(payload.sub);
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired token'));
  }
}

// Helper used by controllers. authMiddleware always runs first, so userId exists.
export function getUserId(req: AuthRequest): number {
  if (!req.userId) throw new AppError(401, 'Not authenticated');
  return req.userId;
}
