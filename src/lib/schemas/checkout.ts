import { z } from "zod";

export const CHECKOUT_COUNTRIES = [
  "Sweden",
  "Norway",
  "Denmark",
  "Finland",
  "Germany",
  "Netherlands",
  "France",
  "United Kingdom",
  "United States",
] as const;

export const deliveryMethodSchema = z.enum(["standard", "express"]);
export type DeliveryMethod = z.infer<typeof deliveryMethodSchema>;

export const paymentMethodSchema = z.enum(["card", "apple-pay", "klarna"]);
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const checkoutFormSchema = z
  .object({
    customerEmail: z
      .string()
      .trim()
      .email("Enter a valid email address"),
    marketingOptIn: z.boolean(),
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(60, "First name is too long"),
    lastName: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters")
      .max(60, "Last name is too long"),
    addressLine1: z
      .string()
      .trim()
      .min(4, "Enter a street address")
      .max(120, "Street address is too long"),
    addressLine2: z.string().trim().max(120, "Address line 2 is too long"),
    city: z
      .string()
      .trim()
      .min(2, "Enter a city")
      .max(80, "City name is too long"),
    postalCode: z
      .string()
      .trim()
      .min(3, "Enter a valid postal code")
      .max(20, "Postal code is too long"),
    country: z.string().trim().min(2, "Select a country"),
    phone: z.string().trim().max(30, "Phone number is too long"),
    deliveryMethod: deliveryMethodSchema,
    paymentMethod: paymentMethodSchema,
    cardNumber: z.string().trim(),
    cardExpiry: z.string().trim(),
    cardCvc: z.string().trim(),
    cardholderName: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod !== "card") {
      return;
    }

    const digits = data.cardNumber.replace(/[\s-]/g, "");
    if (!/^\d{13,19}$/.test(digits)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardNumber"],
        message: "Enter a valid 13-19 digit card number",
      });
    }

    if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(data.cardExpiry)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardExpiry"],
        message: "Use MM / YY format",
      });
    }

    if (!/^\d{3,4}$/.test(data.cardCvc)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardCvc"],
        message: "Enter a 3 or 4 digit security code",
      });
    }

    if (data.cardholderName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardholderName"],
        message: "Enter the name on the card",
      });
    }
  });

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const createOrderItemSchema = z.object({
  productId: z.number().int().positive(),
  size: z.string().trim().min(1).max(20),
  quantity: z.number().int().min(1).max(50),
});

export const createOrderRequestSchema = z.object({
  customerEmail: z.string().trim().email(),
  firstName: z.string().trim().min(2).max(60),
  lastName: z.string().trim().min(2).max(60),
  addressLine1: z.string().trim().min(4).max(120),
  addressLine2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(20),
  country: z.string().trim().min(2).max(80),
  deliveryMethod: deliveryMethodSchema,
  paymentMethod: paymentMethodSchema,
  promoCode: z.string().trim().max(32).nullable().optional(),
  items: z.array(createOrderItemSchema).min(1, "Cart cannot be empty"),
});

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;

export const orderConfirmationItemSchema = z.object({
  productId: z.number().int().positive(),
  productTitle: z.string(),
  productBrand: z.string(),
  productImageUrl: z.string(),
  size: z.string(),
  quantity: z.number().int().positive(),
  unitPriceCents: z.number().int().nonnegative(),
  lineTotalCents: z.number().int().nonnegative(),
});

export const orderConfirmationSchema = z.object({
  orderNumber: z.string(),
  status: z.string(),
  createdAt: z.string(),
  customerEmail: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  postalCode: z.string(),
  country: z.string(),
  deliveryMethod: deliveryMethodSchema,
  paymentMethod: paymentMethodSchema,
  promoCode: z.string().nullable(),
  subtotalCents: z.number().int().nonnegative(),
  discountCents: z.number().int().nonnegative(),
  shippingCents: z.number().int().nonnegative(),
  totalCents: z.number().int().nonnegative(),
  items: z.array(orderConfirmationItemSchema),
});

export type OrderConfirmation = z.infer<typeof orderConfirmationSchema>;
