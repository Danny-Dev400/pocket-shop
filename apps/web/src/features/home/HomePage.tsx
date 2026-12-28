import { Catalog } from "../catalog/Catalog";
import { Storefront } from "./Storefront";

export function HomePage() {
  return (
    <main>
      <div className="hero">
        <div>
          <h1>Pocket Shop</h1>
          <p>Small, useful things for your desk.</p>
        </div>
        <Storefront />
      </div>
      <Catalog />
    </main>
  );
}
