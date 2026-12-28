import { useEffect } from "react";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Pocket Shop` : "Pocket Shop";
  }, [title]);
}
