"use client";

import { useSyncExternalStore } from "react";

/* The phone menu's open state, shared by the header and the phone action bar. */
let open = false;
const listeners = new Set<() => void>();

export function setMenuOpen(next: boolean) {
  if (next === open) return;
  open = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMenuOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
}
