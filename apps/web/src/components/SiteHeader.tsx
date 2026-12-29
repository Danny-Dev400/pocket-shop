import { Link } from "react-router";
import { countItems, useCart } from "../features/cart/cartStore";

/** The home page already shows the shop name in large type, so it hides the small one. */
export function SiteHeader({ showName = true }: { showName?: boolean }) {
  const count = countItems(useCart());
  return (
    <header className="site-header">
      <div>
        {showName && (
          <Link to="/" className="shop-name">
            Pocket Shop
          </Link>
        )}
        <Link to="/cart" className="cart-link">
          Cart ({count})
        </Link>
      </div>
    </header>
  );
}
