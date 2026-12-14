"use client";

import type { MouseEvent } from "react";

type UnsavedChangesCheck = () => boolean;

let activeUnsavedChangesCheck: UnsavedChangesCheck | null = null;

/**
 * Registers the current editor's unsaved-changes check.
 * Returns a cleanup function so stale editors cannot leave a guard behind.
 */
export function registerUnsavedChangesGuard(check: UnsavedChangesCheck) {
  activeUnsavedChangesCheck = check;

  return () => {
    if (activeUnsavedChangesCheck === check) {
      activeUnsavedChangesCheck = null;
    }
  };
}

/**
 * Returns false when the user chooses to stay on the current page.
 */
export function confirmUnsavedChanges(): boolean {
  if (!activeUnsavedChangesCheck?.()) {
    return true;
  }

  return window.confirm(
    "You have unsaved changes. Leave this page and discard them?"
  );
}

/**
 * Shared click handler for same-origin links while an editor has unsaved changes.
 * Leaves modified clicks, downloads, external links, and same-page links untouched.
 */
export function handleGuardedNavigationClick(event: MouseEvent<HTMLAnchorElement>): void {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) return;

  const link = event.currentTarget;
  if (link.target && link.target !== "_self") return;
  if (link.hasAttribute("download")) return;

  const destination = new URL(link.href, window.location.href);
  const current = new URL(window.location.href);
  if (destination.origin !== current.origin) return;
  if (
    destination.pathname === current.pathname &&
    destination.search === current.search &&
    destination.hash === current.hash
  ) return;

  if (!confirmUnsavedChanges()) event.preventDefault();
}
