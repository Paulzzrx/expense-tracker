import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(30),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a hex value like #ff8800'),
});
