import { useEffect } from "react";

const SITE = __APP_ENVIRONMENT__ === "qa" ? "Pocket Shop QA" : "Pocket Shop";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE;
  }, [title]);
}
