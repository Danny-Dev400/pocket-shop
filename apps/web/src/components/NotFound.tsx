import { Link } from "react-router";
import { usePageTitle } from "../lib/usePageTitle";

export function NotFound({ what }: { what: "Page" | "Product" }) {
  usePageTitle(`${what} not found`);
  return (
    <>
      <h1>{what} not found</h1>
      <p>It may have been removed, or the address may be wrong.</p>
      <Link to="/">See all products</Link>
    </>
  );
}
