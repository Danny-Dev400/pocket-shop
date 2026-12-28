import { ApiStatus } from "./ApiStatus";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        <strong>Demo store.</strong> Nothing is really for sale. Please do not enter real personal data.
      </p>
      <p>
        Version {__APP_VERSION__}
        {__APP_COMMIT__ && ` (${__APP_COMMIT__})`}. <ApiStatus />
      </p>
    </footer>
  );
}
