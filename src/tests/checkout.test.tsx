import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  checkoutFormSchema,
  type OrderConfirmation,
} from "@/lib/schemas/checkout";
import { makeStore } from "@/store";
import { addToCart, hydrateCart } from "@/store/slices/cart-slice";

const sampleCartItem = {
  productId: 15970,
  slug: "nordic-shell-jacket-15970",
  title: "Nordic 3L Technical Shell Jacket",
  brand: "Folio",
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  size: "M",
  color: "Olive",
  unitPriceCents: 18500,
  quantity: 1,
  stockCount: 8,
};

const mockConfirmation: OrderConfirmation = {
  orderNumber: "FM-2026-A1B2C3",
  status: "confirmed",
  createdAt: "2026-09-15T17:58:04.000Z",
  customerEmail: "elena.lindqvist@example.com",
  firstName: "Elena",
  lastName: "Lindqvist",
  addressLine1: "Vasagatan 16, Apt 4B",
  addressLine2: null,
  city: "Stockholm",
  postalCode: "111 20",
  country: "Sweden",
  deliveryMethod: "express",
  paymentMethod: "klarna",
  promoCode: null,
  subtotalCents: 18500,
  discountCents: 0,
  shippingCents: 1500,
  totalCents: 20000,
  items: [
    {
      productId: 15970,
      productTitle: "Nordic 3L Technical Shell Jacket",
      productBrand: "Folio",
      productImageUrl: sampleCartItem.imageUrl,
      size: "M",
      quantity: 1,
      unitPriceCents: 18500,
      lineTotalCents: 18500,
    },
  ],
};

describe("Checkout flow", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("validates card fields conditionally in checkoutFormSchema", () => {
    const baseData = {
      customerEmail: "elena@example.com",
      marketingOptIn: false,
      firstName: "Elena",
      lastName: "Lindqvist",
      addressLine1: "Vasagatan 16",
      addressLine2: "",
      city: "Stockholm",
      postalCode: "111 20",
      country: "Sweden",
      phone: "",
      deliveryMethod: "standard" as const,
      paymentMethod: "card" as const,
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
      cardholderName: "",
    };

    const invalidCard = checkoutFormSchema.safeParse(baseData);
    expect(invalidCard.success).toBe(false);

    const validKlarna = checkoutFormSchema.safeParse({
      ...baseData,
      paymentMethod: "klarna",
    });
    expect(validKlarna.success).toBe(true);
  });

  it("shows hydration skeleton before cart hydrates and empty state once hydrated", () => {
    const store = makeStore();

    const { rerender } = render(
      <Provider store={store}>
        <TooltipProvider>
          <CheckoutForm />
        </TooltipProvider>
      </Provider>,
    );

    expect(
      screen.getByRole("status", { name: "Loading checkout" }),
    ).toBeInTheDocument();

    act(() => {
      store.dispatch(hydrateCart({ items: [], promoCode: null }));
    });

    rerender(
      <Provider store={store}>
        <TooltipProvider>
          <CheckoutForm />
        </TooltipProvider>
      </Provider>,
    );

    expect(
      screen.getByRole("heading", { name: "Your cart is empty" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Catalog" })).toHaveAttribute(
      "href",
      "/shop",
    );
  });

  it("validates inputs, updates express shipping total, submits order, and displays confirmation", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(addToCart(sampleCartItem));

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(mockConfirmation), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(
      <Provider store={store}>
        <TooltipProvider>
          <CheckoutForm />
        </TooltipProvider>
      </Provider>,
    );

    await user.click(screen.getByRole("button", { name: /complete order/i }));
    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Email"), "elena.lindqvist@example.com");
    await user.type(screen.getByLabelText("First name"), "Elena");
    await user.type(screen.getByLabelText("Last name"), "Lindqvist");
    await user.type(screen.getByLabelText("Street address"), "Vasagatan 16, Apt 4B");
    await user.type(screen.getByLabelText("City"), "Stockholm");
    await user.type(screen.getByLabelText("Postal code"), "111 20");

    await user.click(screen.getByLabelText(/express courier/i));
    expect(screen.getByText("$200.00")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Klarna" }));
    await user.click(screen.getByRole("button", { name: /complete order/i }));

    expect(
      await screen.findByRole("heading", { name: "Thank you, Elena" }),
    ).toBeInTheDocument();
    expect(screen.getByText("FM-2026-A1B2C3")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/orders",
      expect.objectContaining({ method: "POST" }),
    );
    expect(store.getState().cart.items).toHaveLength(0);
  }, 15_000);
});
