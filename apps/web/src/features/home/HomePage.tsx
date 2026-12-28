import { Storefront } from "./Storefront";

export function HomePage() {
  return (
    <main className="hero">
      <div>
        <h1>Pocket Shop</h1>
        <p>Small, useful things for your desk. We are stocking the shelves, so come back soon.</p>
      </div>
      <Storefront />
    </main>
  );
}
