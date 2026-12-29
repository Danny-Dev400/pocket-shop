import { Link } from "react-router";

export function EmptyCart() {
  return (
    <>
      <p>Your cart is empty.</p>
      <Link to="/">See all products</Link>
    </>
  );
}
