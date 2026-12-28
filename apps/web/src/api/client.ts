import type { Health, ProductSummary } from "@pocket-shop/shared";

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, { signal });
  if (!response.ok) throw new Error(`GET ${path} answered ${response.status}`);
  return (await response.json()) as T;
}

export const getHealth = (signal?: AbortSignal) => get<Health>("/health", signal);
export const getProducts = (signal?: AbortSignal) => get<ProductSummary[]>("/products", signal);
