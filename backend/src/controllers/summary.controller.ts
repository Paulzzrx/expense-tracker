import { NextFunction, Response } from 'express';
import { summaryService } from '../services/summary.service';
import { AuthRequest, getUserId } from '../middlewares/auth.middleware';
import { validate } from '../validators/validate';
import { monthQuerySchema, yearQuerySchema } from '../validators/expense.validator';

export function monthly(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { month } = validate(monthQuerySchema, req.query);
    res.json(summaryService.monthly(getUserId(req), month));
  } catch (error) {
    next(error);
  }
}

export function yearly(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { year } = validate(yearQuerySchema, req.query);
    res.json(summaryService.yearly(getUserId(req), year));
  } catch (error) {
    next(error);
  }
}
