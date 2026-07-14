import { z } from 'zod';

export const ExampleSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Name is required'),
  createdAt: z.string().datetime(),
});

export type Example = z.infer<typeof ExampleSchema>;

export function createExample(name: string): Omit<Example, 'id' | 'createdAt'> {
  return { name };
}
