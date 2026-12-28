import type { Health, ProductDetails, ProductSummary } from "@pocket-shop/shared";

export class ApiError extends Error {
  readonly status: number;

  constructor(path: string, status: number) {
    super(`GET ${path} answered ${status}`);
    this.status = status;
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, { signal });
  if (!response.ok) throw new ApiError(path, response.status);
  return (await response.json()) as T;
}

export const getHealth = (signal?: AbortSignal) => get<Health>("/health", signal);
export const getProducts = (signal?: AbortSignal) => get<ProductSummary[]>("/products", signal);
export const getProduct = (slug: string, signal?: AbortSignal) =>
  get<ProductDetails>(`/products/${encodeURIComponent(slug)}`, signal);
