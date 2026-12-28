import { useEffect, useState } from "react";
import { getHealth } from "../api/client";

const LABELS = {
  checking: "Checking API…",
  online: "API online",
  offline: "API unavailable",
};

export function ApiStatus() {
  const [status, setStatus] = useState<keyof typeof LABELS>("checking");

  useEffect(() => {
    const request = new AbortController();
    getHealth(request.signal).then(
      () => setStatus("online"),
      () => {
        if (!request.signal.aborted) setStatus("offline");
      },
    );
    return () => request.abort();
  }, []);

  return <span role="status">{LABELS[status]}</span>;
}
