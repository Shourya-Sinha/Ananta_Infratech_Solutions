import { create } from "zustand";

/** How long a successful unlock lasts while the app stays open and idle. */
export const SESSION_MS = 5 * 60_000;

/** In-memory only: the lock resets on every app start. */
export const useLockStore = create((set) => ({
  unlockedUntil: 0,
  unlock: () => set({ unlockedUntil: Date.now() + SESSION_MS }),
  lock: () => set({ unlockedUntil: 0 }),
}));
