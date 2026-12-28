import type { ProductSummary } from "@pocket-shop/shared";
import { useEffect, useState } from "react";
import { getProducts } from "../../api/client";

type State = { status: "loading" } | { status: "failed" } | { status: "ready"; products: ProductSummary[] };

export function useProducts() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    getProducts(request.signal).then(
      (products) => setState({ status: "ready", products }),
      () => {
        if (!request.signal.aborted) setState({ status: "failed" });
      },
    );
    return () => request.abort();
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  return { state, retry };
}
