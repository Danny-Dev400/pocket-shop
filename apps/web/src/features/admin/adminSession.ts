import { useSyncExternalStore } from "react";

/** "expired" keeps the open page behind the password form, so unsaved changes are not lost. */
type AdminSession = "checking" | "failed" | "out" | "in" | "expired";

let session: AdminSession = "checking";
const listeners = new Set<() => void>();

export function setAdminSession(next: AdminSession) {
  session = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useAdminSession = () => useSyncExternalStore(subscribe, () => session);
