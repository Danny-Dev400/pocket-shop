import type {
  CartItem,
  Customer,
  CustomerErrors,
  Health,
  PaymentResult,
  ProductDetails,
  ProductSummary,
  Quote,
  Receipt,
} from "@pocket-shop/shared";

export type CheckoutReview = { customer: Customer; quote: Quote };

export class ApiError extends Error {
  readonly status: number;
  /** Messages for each form field, when the API rejected the details. */
  readonly fields?: CustomerErrors;
  /** The cart as it can be sold now, when prices or stock changed. */
  readonly quote?: Quote;

  constructor(path: string, status: number, details: { fields?: CustomerErrors; quote?: Quote } | null) {
    super(`${path} answered ${status}`);
    this.status = status;
    this.fields = details?.fields;
    this.quote = details?.quote;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init);
  if (response.ok) return (await response.json()) as T;
  const details = (await response.json().catch(() => null)) as { fields?: CustomerErrors; quote?: Quote } | null;
  throw new ApiError(path, response.status, details);
}

export const getHealth = (signal?: AbortSignal) => request<Health>("/health", { signal });
export const getProducts = (signal?: AbortSignal) => request<ProductSummary[]>("/products", { signal });
export const getProduct = (slug: string, signal?: AbortSignal) =>
  request<ProductDetails>(`/products/${encodeURIComponent(slug)}`, { signal });

const post = <T>(path: string, body: unknown) =>
  request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const postCheckout = (customer: Customer, items: CartItem[]) =>
  post<CheckoutReview>("/checkout", { customer, items });

type Purchase = {
  checkoutId: string;
  customer: Customer;
  items: CartItem[];
  /** The total the shopper accepted. The API refuses to charge a different one. */
  totalCents: number;
  payment: PaymentResult;
};

export const postOrder = (purchase: Purchase) => post<Receipt>("/orders", purchase);

/** The receipt of a purchase, or null while it has not been paid. */
export const getReceipt = (checkoutId: string, signal?: AbortSignal) =>
  request<{ receipt: Receipt | null }>(`/orders/receipt/${checkoutId}`, { signal });

export const findOrder = (number: string, email: string) => post<Receipt>("/orders/lookup", { number, email });
