export const MAX_RETAINED_DEMO_ORDERS = 5;

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) {
    return "***@redacted.invalid";
  }
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const visiblePrefix = local.slice(0, Math.min(2, local.length));
  return `${visiblePrefix}***@${domain}`;
}

export function maskTextField(value: string, visibleChars: number = 1): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }
  const prefix = trimmed.slice(0, Math.min(visibleChars, trimmed.length));
  return `${prefix}***`;
}

export interface OrderContactInput {
  customerEmail: string;
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface AnonymizedOrderContact {
  customerEmail: string;
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  postalCode: string;
  country: string;
}

export function anonymizeOrderContact(
  input: OrderContactInput,
): AnonymizedOrderContact {
  return {
    customerEmail: maskEmail(input.customerEmail),
    firstName: maskTextField(input.firstName, 1),
    lastName: maskTextField(input.lastName, 1),
    addressLine1: maskTextField(input.addressLine1, 3),
    addressLine2: input.addressLine2 ? "***" : null,
    city: input.city.trim(),
    postalCode: maskTextField(input.postalCode, 2),
    country: input.country.trim(),
  };
}
