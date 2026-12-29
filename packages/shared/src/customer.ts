export type Customer = { name: string; email: string; address: string; city: string; postalCode: string };

export type CustomerErrors = Partial<Record<keyof Customer, string>>;

/** What POST /api/checkout answers with 422. */
export type CheckoutRejection = { error: string; fields: CustomerErrors };

type Rule = { max: number; missing: string; invalid?: string; pattern?: RegExp };

const rules: Record<keyof Customer, Rule> = {
  name: { max: 100, missing: "Enter your name." },
  email: {
    max: 254,
    missing: "Enter your email.",
    pattern: /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/,
    invalid: "Enter an email like name@example.com.",
  },
  address: { max: 200, missing: "Enter your address." },
  city: { max: 100, missing: "Enter your city." },
  postalCode: {
    max: 12,
    missing: "Enter your postal code.",
    pattern: /^[a-z0-9][a-z0-9 -]*[a-z0-9]$/i,
    invalid: "Use only letters, numbers, spaces and hyphens.",
  },
};

export const customerFields = Object.keys(rules) as (keyof Customer)[];

/** Cleans and checks delivery details. The browser uses it for quick messages, the server decides. */
export function checkCustomer(input: unknown): { customer: Customer; errors: CustomerErrors } {
  const values = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const customer = {} as Customer;
  const errors: CustomerErrors = {};
  for (const field of customerFields) {
    const raw = values[field];
    const value = typeof raw === "string" ? raw.replace(/[\p{Cc}\s]+/gu, " ").trim() : "";
    const { max, missing, pattern, invalid } = rules[field];
    customer[field] = value;
    if (!value) errors[field] = missing;
    else if (value.length > max) errors[field] = `Use ${max} characters or fewer.`;
    else if (pattern && !pattern.test(value)) errors[field] = invalid;
  }
  return { customer, errors };
}
