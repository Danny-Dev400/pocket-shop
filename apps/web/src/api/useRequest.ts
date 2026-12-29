import { useEffect, useRef, useState } from "react";
import { ApiError } from "./client";

type State<T> = { status: "loading" } | { status: "failed" } | { status: "missing" } | { status: "ready"; data: T };

/** Last answers, shown at once when the shopper comes back while a fresh one loads. */
const lastAnswers = new Map<string, unknown>();

/**
 * Loads once per mount. Give the component a `key` to load something else.
 * With `remember: false` every visit starts from scratch.
 */
export function useRequest<T>(name: string, load: (signal: AbortSignal) => Promise<T>, { remember = true } = {}) {
  const [state, setState] = useState<State<T>>(() =>
    remember && lastAnswers.has(name) ? { status: "ready", data: lastAnswers.get(name) as T } : { status: "loading" },
  );
  const [attempt, setAttempt] = useState(0);
  const loader = useRef(load);

  useEffect(() => {
    const request = new AbortController();
    loader.current(request.signal).then(
      (data) => {
        if (remember) lastAnswers.set(name, data);
        setState({ status: "ready", data });
      },
      (error: unknown) => {
        if (request.signal.aborted) return;
        lastAnswers.delete(name);
        setState({ status: error instanceof ApiError && error.status === 404 ? "missing" : "failed" });
      },
    );
    return () => request.abort();
  }, [name, remember, attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  return { state, retry };
}
