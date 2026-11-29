import { z } from 'zod';

const isValidDate = (value: string) => !Number.isNaN(Date.parse(value));

export const expenseSchema = z.object({
  amount: z.number('Amount must be a number').positive('Amount must be greater than 0').max(1_000_000),
  description: z.string().trim().min(1, 'Description is required').max(120),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in the format YYYY-MM-DD')
    .refine(isValidDate, 'Invalid date'),
  categoryId: z.number().int().positive('Category is required'),
});

// Query string values always arrive as text, so we "coerce" them to numbers
export const listExpensesSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in the format YYYY-MM').optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const monthQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in the format YYYY-MM'),
});

export const yearQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
});
