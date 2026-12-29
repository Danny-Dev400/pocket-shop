import type { AdminOrdersPage, AdminProduct, ProductInput } from "@pocket-shop/shared";
import { setAdminSession } from "../features/admin/adminSession";
import { ApiError, post, request } from "./client";

/** Asks for the password again when the session has ended. */
async function signedIn<T>(answer: Promise<T>): Promise<T> {
  try {
    return await answer;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) setAdminSession("expired");
    throw error;
  }
}

export const getSession = () => request<{ ok: true }>("/admin/session");
export const signIn = (password: string) => post<{ ok: true }>("/admin/sign-in", { password });
export const signOut = () => post<{ ok: true }>("/admin/sign-out", {});

export const getAdminProducts = (signal?: AbortSignal) =>
  signedIn(request<AdminProduct[]>("/admin/products", { signal }));

export const getAdminOrders = (page: string, signal?: AbortSignal) =>
  signedIn(request<AdminOrdersPage>(`/admin/orders?page=${encodeURIComponent(page)}`, { signal }));

export const createProduct = (product: ProductInput) => signedIn(post<AdminProduct>("/admin/products", product));

/** `seenStock` is the stock shown when the edit began, so a sale made meanwhile is not undone. */
export const updateProduct = (id: number, product: ProductInput, seenStock: number) =>
  signedIn(post<AdminProduct>(`/admin/products/${id}`, { ...product, seenStock }, "PUT"));

export const resetQaData = () => signedIn(post<{ products: number }>("/admin/reset", {}));
