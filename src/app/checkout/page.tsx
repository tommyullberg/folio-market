import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your Folio Market order with shipping, delivery, and payment confirmation.",
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
