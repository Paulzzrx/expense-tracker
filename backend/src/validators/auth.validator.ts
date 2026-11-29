import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must have at least 2 characters').max(60),
  email: z.email('Invalid email').toLowerCase(),
  // bcrypt only uses the first 72 bytes, so we limit the size
  password: z.string().min(8, 'Password must have at least 8 characters').max(72),
});

export const loginSchema = z.object({
  email: z.email('Invalid email').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});
