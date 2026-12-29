import type { Receipt } from "@pocket-shop/shared";
import { Amounts } from "../../components/Amounts";

const STATUS: Record<Receipt["status"], string> = { pending: "Pending", paid: "Paid" };

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

export function OrderDetails({ order }: { order: Receipt }) {
  return (
    <section className="summary order" aria-label={`Order ${order.number}`}>
      <p className="number">{order.number}</p>
      <p>
        <strong>{STATUS[order.status]}</strong> on {date.format(new Date(order.createdAt))}
      </p>
      <Amounts lines={order.lines} totals={order} />
    </section>
  );
}
