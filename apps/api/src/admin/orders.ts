import { asc, desc, inArray } from "drizzle-orm";
import { getDb } from "../db/client.js";
import { orderItems, orders } from "../db/schema.js";
import type { AdminOrdersPage } from "../shared.js";

const PAGE_SIZE = 20;

/** Newest first. Pages start at 1. */
export async function listOrders(page: number): Promise<AdminOrdersPage> {
  // One more than needed, to know whether another page follows.
  const rows = await getDb()
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt), desc(orders.id))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);
  const shown = rows.slice(0, PAGE_SIZE);
  const items = await getDb()
    .select()
    .from(orderItems)
    .where(
      inArray(
        orderItems.orderId,
        shown.map(({ id }) => id),
      ),
    )
    .orderBy(asc(orderItems.id));

  return {
    hasMore: rows.length > PAGE_SIZE,
    orders: shown.map((order) => ({
      number: order.number,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      name: order.name,
      email: order.email,
      address: order.address,
      city: order.city,
      postalCode: order.postalCode,
      lines: items
        .filter(({ orderId }) => orderId === order.id)
        .map((item) => ({ name: item.productName, priceCents: item.unitPriceCents, quantity: item.quantity })),
      subtotalCents: order.subtotalCents,
      shippingCents: order.shippingCents,
      totalCents: order.totalCents,
    })),
  };
}
