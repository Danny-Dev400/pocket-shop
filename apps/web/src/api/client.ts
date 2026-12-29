import type {
  CartItem,
  CheckoutRejection,
  Customer,
  CustomerErrors,
  Health,
  ProductDetails,
  ProductSummary,
  Quote,
} from "@pocket-shop/shared";

export type CheckoutReview = { customer: Customer; quote: Quote };

export class ApiError extends Error {
  readonly status: number;
  /** Messages for each form field, when the API rejected the details. */
  readonly fields?: CustomerErrors;

  constructor(path: string, status: number, fields?: CustomerErrors) {
    super(`${path} answered ${status}`);
    this.status = status;
    this.fields = fields;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init);
  if (response.ok) return (await response.json()) as T;
  const rejection =
    response.status === 422 ? ((await response.json().catch(() => null)) as CheckoutRejection | null) : null;
  throw new ApiError(path, response.status, rejection?.fields);
}

export const getHealth = (signal?: AbortSignal) => request<Health>("/health", { signal });
export const getProducts = (signal?: AbortSignal) => request<ProductSummary[]>("/products", { signal });
export const getProduct = (slug: string, signal?: AbortSignal) =>
  request<ProductDetails>(`/products/${encodeURIComponent(slug)}`, { signal });

export const postCheckout = (customer: Customer, items: CartItem[]) =>
  request<CheckoutReview>("/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customer, items }),
  });
