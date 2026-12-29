import { Link } from "react-router";
import { ApiStatus } from "./ApiStatus";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        <strong>Demo store.</strong> Nothing is really for sale. Please do not enter real personal data.
      </p>
      <Link to="/orders">Find an order</Link>
      <p>
        Version {__APP_VERSION__}
        {__APP_COMMIT__ && ` (${__APP_COMMIT__})`}. <ApiStatus />
      </p>
    </footer>
  );
}
