import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Введите имя (минимум 2 символа)").max(80),
  email: z.string().trim().email("Некорректный email").toLowerCase(),
  phone: z.string().trim().max(30).optional().default(""),
  password: z
    .string()
    .min(6, "Пароль должен содержать минимум 6 символов")
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Введите корректный email").toLowerCase(),
  password: z.string().min(1, "Введите пароль"),
});

export const validatePromoSchema = z.object({
  code: z.string().trim().min(1, "Введите промокод").max(40),
  subtotal: z.number().int().min(0),
});

export const orderItemInputSchema = z.object({
  menuItemId: z.string().min(1),
  quantity: z.number().int().min(1).max(30),
  modifierOptionIds: z.array(z.string().min(1)).default([]),
});

export const createOrderSchema = z
  .object({
    source: z.enum(["WEB", "KIOSK", "AI_BUILDER"]).default("WEB"),
    fulfillment: z.enum(["DELIVERY", "PICKUP", "DINE_IN"]),
    customerName: z
      .string()
      .trim()
      .min(2, "Укажите имя для заказа")
      .max(80),
    customerPhone: z
      .string()
      .trim()
      .min(3, "Укажите телефон или номер стойки")
      .max(40),
    deliveryAddress: z.string().trim().max(240).optional().nullable(),
    comment: z.string().trim().max(400).optional().nullable(),
    promoCode: z.string().trim().max(40).optional().nullable(),
    useBonusPoints: z.number().int().min(0).max(5_000_000).default(0),
    isAiComboDiscount: z.boolean().default(false),
    items: z.array(orderItemInputSchema).min(1, "Корзина не может быть пустой"),
  })
  .superRefine((data, ctx) => {
    if (
      data.fulfillment === "DELIVERY" &&
      (!data.deliveryAddress || data.deliveryAddress.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryAddress"],
        message: "Укажите адрес доставки (минимум 5 символов)",
      });
    }
  });

export const toggleFavoriteSchema = z.object({
  menuItemId: z.string().min(1),
});

export const adminMenuCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(5).max(500),
  price: z.number().int().min(1000).max(5_000_000),
  oldPrice: z.number().int().min(1000).max(5_000_000).nullable().optional(),
  weightGrams: z.number().int().min(10).max(5000),
  calories: z.number().int().min(0).max(5000),
  protein: z.number().int().min(0).max(500),
  fat: z.number().int().min(0).max(500),
  carbs: z.number().int().min(0).max(500),
  imageUrl: z.string().trim().min(1).default("/images/dishes/burger-mustard-smash.jpg"),
  badges: z.array(z.string()).default([]),
  allergens: z.array(z.string()).default([]),
  categoryId: z.string().min(1),
  isAvailable: z.boolean().default(true),
  isCombo: z.boolean().default(false),
  isUpsell: z.boolean().default(false),
});

export const adminMenuUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(5).max(500).optional(),
  price: z.number().int().min(1000).max(5_000_000).optional(),
  oldPrice: z.number().int().min(1000).max(5_000_000).nullable().optional(),
  weightGrams: z.number().int().min(10).max(5000).optional(),
  calories: z.number().int().min(0).max(5000).optional(),
  badges: z.array(z.string()).optional(),
  allergens: z.array(z.string()).optional(),
  categoryId: z.string().min(1).optional(),
  isAvailable: z.boolean().optional(),
  isCombo: z.boolean().optional(),
  isUpsell: z.boolean().optional(),
});

export const kdsUpdateStatusSchema = z.object({
  status: z.enum([
    "RECEIVED",
    "PREPARING",
    "READY",
    "ON_THE_WAY",
    "COMPLETED",
    "CANCELLED",
  ]),
});

export const aiBuilderInputSchema = z.object({
  mood: z.enum(["hearty", "quick", "spicy", "light", "party"]),
  targetCalories: z.number().int().min(300).max(3000),
  macroFocus: z.enum(["balanced", "high_protein", "max_taste"]),
  allergens: z.array(z.string()).default([]),
  budget: z.number().int().min(25000).max(300000),
  customPrompt: z.string().trim().max(300).optional().default(""),
});
