import { z } from 'zod';
import { AppError } from '../utils/AppError';

// Checks data against a zod schema. Throws a 400 error with the list of problems.
export function validate<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new AppError(400, 'Validation failed', details);
  }

  return result.data;
}
