import crypto from "node:crypto";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import {
  EXPRESS_SHIPPING_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
  resolvePromoCode,
  STANDARD_SHIPPING_CENTS,
} from "@/lib/cart-pricing";
import { deriveRatingAndStock } from "@/lib/catalog-seed-helpers";
import {
  anonymizeOrderContact,
  MAX_RETAINED_DEMO_ORDERS,
} from "@/lib/order-privacy";
import {
  createOrderRequestSchema,
  orderConfirmationSchema,
} from "@/lib/schemas/checkout";

class OrderValidationError extends Error {
  readonly status: number;

  constructor(message: string, status: number = 400) {
    super(message);
    this.name = "OrderValidationError";
    this.status = status;
  }
}

function generateOrderNumber(): string {
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const year = new Date().getFullYear();
  return `FM-${year}-${suffix}`;
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 },
    );
  }

  const parsed = createOrderRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid checkout details",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const input = parsed.data;

  try {
    const db = getDb();
    const confirmation = await db.transaction(async (tx) => {
      const uniqueIds = Array.from(
        new Set(input.items.map((item) => item.productId)),
      );

      const dbProducts = await tx
        .select()
        .from(products)
        .where(inArray(products.id, uniqueIds));

      const productMap = new Map(dbProducts.map((row) => [row.id, row]));

      const requestedByProduct = new Map<number, number>();
      for (const item of input.items) {
        requestedByProduct.set(
          item.productId,
          (requestedByProduct.get(item.productId) ?? 0) + item.quantity,
        );
      }

      for (const [productId, totalQty] of requestedByProduct.entries()) {
        const product = productMap.get(productId);
        if (!product) {
          throw new OrderValidationError(
            `Product #${productId} is no longer available`,
            404,
          );
        }
        if (product.stockCount < totalQty) {
          throw new OrderValidationError(
            product.stockCount <= 0
              ? `${product.title} is currently out of stock`
              : `Only ${product.stockCount} left in stock for ${product.title}`,
            409,
          );
        }
      }

      const resolvedItems = input.items.map((item) => {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new OrderValidationError(
            `Product #${item.productId} is no longer available`,
            404,
          );
        }
        const unitPriceCents = product.priceCents;
        const lineTotalCents = unitPriceCents * item.quantity;
        return {
          productId: product.id,
          productTitle: product.title,
          productBrand: product.brand,
          productImageUrl: product.imageUrl,
          size: item.size,
          quantity: item.quantity,
          unitPriceCents,
          lineTotalCents,
        };
      });

      const subtotalCents = resolvedItems.reduce(
        (sum, item) => sum + item.lineTotalCents,
        0,
      );

      const matchedPromo = resolvePromoCode(input.promoCode ?? null);
      const appliedPromoCode = matchedPromo ? matchedPromo.code : null;
      const discountCents = matchedPromo
        ? Math.round((subtotalCents * matchedPromo.percentOff) / 100)
        : 0;

      const discountedSubtotalCents = Math.max(
        0,
        subtotalCents - discountCents,
      );

      const shippingCents =
        input.deliveryMethod === "express"
          ? EXPRESS_SHIPPING_CENTS
          : discountedSubtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
            ? 0
            : STANDARD_SHIPPING_CENTS;

      const totalCents = discountedSubtotalCents + shippingCents;
      const orderNumber = generateOrderNumber();
      const anonymized = anonymizeOrderContact(input);

      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          status: "confirmed",
          customerEmail: anonymized.customerEmail,
          firstName: anonymized.firstName,
          lastName: anonymized.lastName,
          addressLine1: anonymized.addressLine1,
          addressLine2: anonymized.addressLine2,
          city: anonymized.city,
          postalCode: anonymized.postalCode,
          country: anonymized.country,
          deliveryMethod: input.deliveryMethod,
          paymentMethod: input.paymentMethod,
          promoCode: appliedPromoCode,
          subtotalCents,
          discountCents,
          shippingCents,
          totalCents,
        })
        .returning();

      if (!insertedOrder) {
        throw new Error("Failed to persist order");
      }

      await tx.insert(orderItems).values(
        resolvedItems.map((item) => ({
          orderId: insertedOrder.id,
          productId: item.productId,
          productTitle: item.productTitle,
          productBrand: item.productBrand,
          productImageUrl: item.productImageUrl,
          size: item.size,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          lineTotalCents: item.lineTotalCents,
        })),
      );

      for (const [productId, totalQty] of requestedByProduct.entries()) {
        const product = productMap.get(productId);
        const remaining = (product?.stockCount ?? 0) - totalQty;
        const baselineStock = Math.max(
          4,
          deriveRatingAndStock(productId).stockCount,
        );
        const nextStock = remaining <= 0 ? baselineStock : remaining;

        await tx
          .update(products)
          .set({
            stockCount: nextStock,
            updatedAt: new Date(),
          })
          .where(eq(products.id, productId));
      }

      const staleOrders = await tx
        .select({ id: orders.id })
        .from(orders)
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .offset(MAX_RETAINED_DEMO_ORDERS);

      if (staleOrders.length > 0) {
        const staleOrderIds = staleOrders.map((row) => row.id);
        const staleItems = await tx
          .select({
            productId: orderItems.productId,
            quantity: orderItems.quantity,
          })
          .from(orderItems)
          .where(inArray(orderItems.orderId, staleOrderIds));

        const restoreByProduct = new Map<number, number>();
        for (const item of staleItems) {
          restoreByProduct.set(
            item.productId,
            (restoreByProduct.get(item.productId) ?? 0) + item.quantity,
          );
        }

        for (const [productId, restoreQty] of restoreByProduct.entries()) {
          const baselineStock = Math.max(
            4,
            deriveRatingAndStock(productId).stockCount,
          );
          await tx
            .update(products)
            .set({
              stockCount: sql`LEAST(${baselineStock}, ${products.stockCount} + ${restoreQty})`,
              updatedAt: new Date(),
            })
            .where(eq(products.id, productId));
        }

        await tx.delete(orders).where(inArray(orders.id, staleOrderIds));
      }

      return orderConfirmationSchema.parse({
        orderNumber: insertedOrder.orderNumber,
        status: insertedOrder.status,
        createdAt: insertedOrder.createdAt.toISOString(),
        customerEmail: input.customerEmail,
        firstName: input.firstName,
        lastName: input.lastName,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2 || null,
        city: input.city,
        postalCode: input.postalCode,
        country: input.country,
        deliveryMethod: input.deliveryMethod,
        paymentMethod: input.paymentMethod,
        promoCode: insertedOrder.promoCode,
        subtotalCents: insertedOrder.subtotalCents,
        discountCents: insertedOrder.discountCents,
        shippingCents: insertedOrder.shippingCents,
        totalCents: insertedOrder.totalCents,
        items: resolvedItems,
      });
    });

    return NextResponse.json(confirmation, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof OrderValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    console.error("Failed to create order:", error);
    return NextResponse.json(
      { error: "Unable to place order right now. Please try again." },
      { status: 500 },
    );
  }
}
