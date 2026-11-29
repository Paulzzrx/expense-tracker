import { NextFunction, Response } from 'express';
import { categoryService } from '../services/category.service';
import { AuthRequest, getUserId } from '../middlewares/auth.middleware';
import { validate } from '../validators/validate';
import { categorySchema } from '../validators/category.validator';

export function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    res.json(categoryService.list(getUserId(req)));
  } catch (error) {
    next(error);
  }
}

export function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = validate(categorySchema, req.body);
    res.status(201).json(categoryService.create(getUserId(req), data));
  } catch (error) {
    next(error);
  }
}

export function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = validate(categorySchema, req.body);
    res.json(categoryService.update(getUserId(req), Number(req.params.id), data));
  } catch (error) {
    next(error);
  }
}

export function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    categoryService.remove(getUserId(req), Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
