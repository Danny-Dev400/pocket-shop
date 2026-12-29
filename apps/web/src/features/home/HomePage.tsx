import { Catalog } from "../catalog/Catalog";
import { SiteHeader } from "../../components/SiteHeader";
import { usePageTitle } from "../../lib/usePageTitle";
import { Storefront } from "./Storefront";

export function HomePage() {
  usePageTitle();
  return (
    <>
      <SiteHeader showName={false} />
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
    </>
  );
}
