/**
 * Lets the diary know that an entry was changed on another screen. It refetches
 * on focus, but a save that ends after the user is back would be missed.
 */
const listeners = new Set<() => void>()

/**
 * Calls `listener` after every saved change.
 * @returns A function that stops the calls.
 */
export function subscribeToEntryChanges(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Tells every subscriber that an entry was changed. */
export function notifyEntryChanged(): void {
  listeners.forEach((listener) => listener())
}
