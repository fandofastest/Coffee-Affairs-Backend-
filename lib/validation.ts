import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

export const categoryCreateSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional().default(0),
});

export const categoryUpdateSchema = categoryCreateSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "At least one field" });

export const menuItemCreateSchema = z.object({
  name: z.string().min(1).max(150),
  description: z.string().max(1000).optional(),
  price: z.number().min(0),
  currency: z.string().min(1).max(10).optional().default("THB"),
  categoryId: z.string().min(1),
  imageUrl: z.string().url().optional(),
  isAvailable: z.boolean().optional().default(true),
});

export const menuItemUpdateSchema = menuItemCreateSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "At least one field" });

export const promotionCreateSchema = z.object({
  title: z.string().min(1).max(150),
  description: z.string().max(1000).optional(),
  imageUrl: z.string().url().optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  isActive: z.boolean().optional().default(true),
});

export const promotionUpdateSchema = promotionCreateSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "At least one field" });

export const objectIdParamSchema = z.object({
  id: z.string().min(1),
});

export const feedbackCreateSchema = z.object({
  name: z.string().max(150).optional(),
  email: z.string().email().optional(),
  message: z.string().min(1).max(2000),
  rating: z.number().int().min(1).max(5).optional(),
});
