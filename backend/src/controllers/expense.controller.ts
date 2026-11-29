import { NextFunction, Response } from 'express';
import { expenseService } from '../services/expense.service';
import { AuthRequest, getUserId } from '../middlewares/auth.middleware';
import { validate } from '../validators/validate';
import { expenseSchema, listExpensesSchema } from '../validators/expense.validator';

export function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const filters = validate(listExpensesSchema, req.query);
    res.json(expenseService.list(getUserId(req), filters));
  } catch (error) {
    next(error);
  }
}

export function getById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    res.json(expenseService.getById(getUserId(req), Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}

export function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = validate(expenseSchema, req.body);
    res.status(201).json(expenseService.create(getUserId(req), data));
  } catch (error) {
    next(error);
  }
}

export function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = validate(expenseSchema, req.body);
    res.json(expenseService.update(getUserId(req), Number(req.params.id), data));
  } catch (error) {
    next(error);
  }
}

export function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    expenseService.remove(getUserId(req), Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
