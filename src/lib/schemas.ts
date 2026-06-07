import { z } from 'zod';

export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().min(1).max(120),
    email: z.string().email(),
  }),
  items: z
    .array(
      z.object({
        productSlug: z.string().min(1),
        qty: z.number().int().min(1).max(99),
      }),
    )
    .min(1),
});

export type CheckoutBody = z.infer<typeof checkoutSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginBody = z.infer<typeof loginSchema>;
