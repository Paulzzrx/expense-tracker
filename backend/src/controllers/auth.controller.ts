import { NextFunction, Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { AuthRequest, getUserId } from '../middlewares/auth.middleware';
import { validate } from '../validators/validate';
import { loginSchema, registerSchema } from '../validators/auth.validator';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password } = validate(registerSchema, req.body);
    const result = await authService.register(name, email, password);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = validate(loginSchema, req.body);
    const result = await authService.login(email, password);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export function me(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = authService.getProfile(getUserId(req));
    res.json({ user });
  } catch (error) {
    next(error);
  }
}
