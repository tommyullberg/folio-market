"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CreditCard, Lock, ShoppingCart, Smartphone, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { StorefrontPageSkeleton } from "@/components/cart/storefront-page-skeleton";
import { CheckoutOrderSummary } from "@/components/checkout/checkout-order-summary";
import { OrderConfirmationView } from "@/components/checkout/order-confirmation-view";
import { AppBreadcrumbs } from "@/components/navigation/app-breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useShopActions } from "@/hooks/use-shop-actions";
import { ApiError, submitOrder } from "@/lib/api-client";
import {
  calculateCartTotals,
  EXPRESS_SHIPPING_CENTS,
  STANDARD_SHIPPING_CENTS,
} from "@/lib/cart-pricing";
import { formatPriceCents } from "@/lib/format";
import {
  CHECKOUT_COUNTRIES,
  checkoutFormSchema,
  type CheckoutFormValues,
  type OrderConfirmation,
  type PaymentMethod,
} from "@/lib/schemas/checkout";
import { cn } from "@/lib/utils";
import {
  selectCartHydrated,
  useAppDispatch,
  useAppSelector,
} from "@/store/hooks";
import { clearCart } from "@/store/slices/cart-slice";

const PAYMENT_OPTIONS: readonly {
  id: PaymentMethod;
  label: string;
  icon: typeof CreditCard;
}[] = [
  { id: "card", label: "Credit Card", icon: CreditCard },
  { id: "apple-pay", label: "Apple Pay", icon: Smartphone },
  { id: "klarna", label: "Klarna", icon: Wallet },
];

export function CheckoutForm() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const promoCode = useAppSelector((state) => state.cart.promoCode);
  const hydrated = useAppSelector(selectCartHydrated);
  const { applyPromo, clearPromo } = useShopActions();

  const [confirmedOrder, setConfirmedOrder] =
    useState<OrderConfirmation | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerEmail: "",
      marketingOptIn: false,
      firstName: "",
      lastName: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      postalCode: "",
      country: "Sweden",
      phone: "",
      deliveryMethod: "standard",
      paymentMethod: "card",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
      cardholderName: "",
    },
  });

  const deliveryMethod = useWatch({ control, name: "deliveryMethod" });
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  const baseTotals = calculateCartTotals(items, promoCode);
  const standardShippingLabel = baseTotals.unlockedFreeShipping
    ? "Free"
    : formatPriceCents(STANDARD_SHIPPING_CENTS);

  if (confirmedOrder) {
    return <OrderConfirmationView order={confirmedOrder} />;
  }

  async function onSubmit(values: CheckoutFormValues): Promise<void> {
    setServerError(null);

    try {
      const confirmation = await submitOrder({
        customerEmail: values.customerEmail,
        firstName: values.firstName,
        lastName: values.lastName,
        addressLine1: values.addressLine1,
        addressLine2: values.addressLine2 || undefined,
        city: values.city,
        postalCode: values.postalCode,
        country: values.country,
        deliveryMethod: values.deliveryMethod,
        paymentMethod: values.paymentMethod,
        promoCode,
        items: items.map((item) => ({
          productId: item.productId,
          size: item.size,
          quantity: item.quantity,
        })),
      });

      dispatch(clearCart());
      setConfirmedOrder(confirmation);
      toast.success(`Order ${confirmation.orderNumber} confirmed`);
    } catch (error: unknown) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to complete checkout right now. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  }

  if (!hydrated && items.length === 0) {
    return <StorefrontPageSkeleton label="Loading checkout" columns="split" />;
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <AppBreadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Cart", href: "/cart" },
            { label: "Checkout" },
          ]}
        />

        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-20 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-surface text-muted-foreground">
            <ShoppingCart className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
            Your cart is empty
          </h1>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Add at least one item to your shopping cart before proceeding to
            checkout.
          </p>
          <Button asChild size="lg" className="mt-6 rounded-full">
            <Link href="/shop">Explore Catalog</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AppBreadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Cart", href: "/cart" },
            { label: "Checkout" },
          ]}
        />

        <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Lock className="size-3.5 text-primary" aria-hidden="true" />
          <span>Secure Checkout</span>
        </div>
      </div>

      <header className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete your shipping, delivery, and payment details below.
          </p>
        </div>

        <ol
          aria-label="Checkout progress"
          className="flex items-center gap-2 font-mono text-xs text-muted-foreground"
        >
          <li className="font-semibold text-primary">1. Shipping</li>
          <li aria-hidden="true">&gt;</li>
          <li>2. Delivery</li>
          <li aria-hidden="true">&gt;</li>
          <li>3. Payment</li>
        </ol>
      </header>

      {serverError ? (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {serverError}
        </div>
      ) : null}

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          <section
            aria-labelledby="checkout-contact-heading"
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2
              id="checkout-contact-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              1. Contact Information
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="checkout-email"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Email
                </label>
                <Input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  placeholder="elena.lindqvist@example.com"
                  aria-invalid={Boolean(errors.customerEmail)}
                  {...register("customerEmail")}
                />
                {errors.customerEmail ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.customerEmail.message}
                  </p>
                ) : null}
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  className="size-4 rounded border-input accent-primary"
                  {...register("marketingOptIn")}
                />
                <span>Keep me updated on news and seasonal offers</span>
              </label>
            </div>
          </section>

          <section
            aria-labelledby="checkout-shipping-heading"
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2
              id="checkout-shipping-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              2. Shipping Address
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-first-name"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  First name
                </label>
                <Input
                  id="checkout-first-name"
                  autoComplete="given-name"
                  placeholder="Elena"
                  aria-invalid={Boolean(errors.firstName)}
                  {...register("firstName")}
                />
                {errors.firstName ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.firstName.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="checkout-last-name"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Last name
                </label>
                <Input
                  id="checkout-last-name"
                  autoComplete="family-name"
                  placeholder="Lindqvist"
                  aria-invalid={Boolean(errors.lastName)}
                  {...register("lastName")}
                />
                {errors.lastName ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.lastName.message}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-address-1"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Street address
                </label>
                <Input
                  id="checkout-address-1"
                  autoComplete="address-line1"
                  placeholder="Vasagatan 16, Apt 4B"
                  aria-invalid={Boolean(errors.addressLine1)}
                  {...register("addressLine1")}
                />
                {errors.addressLine1 ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.addressLine1.message}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-address-2"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Apartment, suite, etc.{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id="checkout-address-2"
                  autoComplete="address-line2"
                  placeholder="Floor 4, Door code 1234"
                  {...register("addressLine2")}
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  City
                </label>
                <Input
                  id="checkout-city"
                  autoComplete="address-level2"
                  placeholder="Stockholm"
                  aria-invalid={Boolean(errors.city)}
                  {...register("city")}
                />
                {errors.city ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.city.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="checkout-postal-code"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Postal code
                </label>
                <Input
                  id="checkout-postal-code"
                  autoComplete="postal-code"
                  placeholder="111 20"
                  aria-invalid={Boolean(errors.postalCode)}
                  {...register("postalCode")}
                />
                {errors.postalCode ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.postalCode.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="checkout-country"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Country
                </label>
                <Controller
                  control={control}
                  name="country"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="checkout-country"
                        aria-label="Country"
                        className="h-10 w-full rounded-lg border-input bg-card px-3 text-sm"
                      >
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {CHECKOUT_COUNTRIES.map((country) => (
                          <SelectItem key={country} value={country}>
                            {country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.country ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {errors.country.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Phone{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+46 70 123 45 67"
                  {...register("phone")}
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="checkout-delivery-heading"
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2
              id="checkout-delivery-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              3. Delivery Method
            </h2>

            <div
              role="radiogroup"
              aria-label="Delivery method"
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                  deliveryMethod === "standard"
                    ? "border-primary bg-primary/5"
                    : "border-border bg-background/40 hover:border-primary/40",
                )}
              >
                <input
                  type="radio"
                  value="standard"
                  className="mt-1 size-4 accent-primary"
                  {...register("deliveryMethod")}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      Standard Delivery
                    </span>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      Recommended
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {standardShippingLabel} &middot; 2&ndash;4 business days
                  </p>
                </div>
              </label>

              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                  deliveryMethod === "express"
                    ? "border-primary bg-primary/5"
                    : "border-border bg-background/40 hover:border-primary/40",
                )}
              >
                <input
                  type="radio"
                  value="express"
                  className="mt-1 size-4 accent-primary"
                  {...register("deliveryMethod")}
                />
                <div className="flex-1">
                  <span className="text-sm font-semibold text-foreground">
                    Express Courier
                  </span>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatPriceCents(EXPRESS_SHIPPING_CENTS)} &middot; 1&ndash;2
                    business days
                  </p>
                </div>
              </label>
            </div>
          </section>

          <section
            aria-labelledby="checkout-payment-heading"
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2
              id="checkout-payment-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              4. Payment Method
            </h2>

            <div
              role="tablist"
              aria-label="Payment method"
              className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface p-1"
            >
              {PAYMENT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = paymentMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() =>
                      setValue("paymentMethod", option.id, {
                        shouldValidate: true,
                      })
                    }
                    className={cn(
                      "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                      active
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === "card" ? (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-card-number"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Card Number
                  </label>
                  <Input
                    id="checkout-card-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="4242 4242 4242 4242"
                    aria-invalid={Boolean(errors.cardNumber)}
                    {...register("cardNumber")}
                  />
                  {errors.cardNumber ? (
                    <p role="alert" className="mt-1.5 text-xs text-destructive">
                      {errors.cardNumber.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-card-expiry"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Expiry
                  </label>
                  <Input
                    id="checkout-card-expiry"
                    autoComplete="cc-exp"
                    placeholder="08 / 28"
                    aria-invalid={Boolean(errors.cardExpiry)}
                    {...register("cardExpiry")}
                  />
                  {errors.cardExpiry ? (
                    <p role="alert" className="mt-1.5 text-xs text-destructive">
                      {errors.cardExpiry.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-card-cvc"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    CVC
                  </label>
                  <Input
                    id="checkout-card-cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="424"
                    aria-invalid={Boolean(errors.cardCvc)}
                    {...register("cardCvc")}
                  />
                  {errors.cardCvc ? (
                    <p role="alert" className="mt-1.5 text-xs text-destructive">
                      {errors.cardCvc.message}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-cardholder"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Cardholder Name
                  </label>
                  <Input
                    id="checkout-cardholder"
                    autoComplete="cc-name"
                    placeholder="Elena Lindqvist"
                    aria-invalid={Boolean(errors.cardholderName)}
                    {...register("cardholderName")}
                  />
                  {errors.cardholderName ? (
                    <p role="alert" className="mt-1.5 text-xs text-destructive">
                      {errors.cardholderName.message}
                    </p>
                  ) : null}
                </div>

                <p className="text-[11px] text-muted-foreground sm:col-span-2">
                  Portfolio demo checkout &mdash; no real payment is processed
                  and card details are never stored.
                </p>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-border bg-surface/60 p-4 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">
                  {paymentMethod === "apple-pay"
                    ? "Apple Pay Express"
                    : "Klarna Pay Later"}
                </p>
                <p className="mt-1">
                  Simulated express confirmation for portfolio testing. Click{" "}
                  <span className="font-medium text-foreground">
                    Complete Order
                  </span>{" "}
                  to create your order directly in PostgreSQL.
                </p>
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <CheckoutOrderSummary
            items={items}
            promoCode={promoCode}
            deliveryMethod={deliveryMethod}
            isSubmitting={isSubmitting}
            onApplyPromo={applyPromo}
            onClearPromo={clearPromo}
          />
        </div>
      </form>
    </main>
  );
}
