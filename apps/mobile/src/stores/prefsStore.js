import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "ananta.prefs.v1";

/**
 * Accent palettes the user can pick in Settings. `main` is the solid colour,
 * `bright` the lighter end of the gradient. Only accent surfaces (tab pill,
 * accent buttons) use these, so text contrast and status colours never change.
 */
export const ACCENTS = {
  amber: { label: "Amber", main: "#C97A1F", bright: "#E0982E" },
  teal: { label: "Teal", main: "#1F7A72", bright: "#2A9C8F" },
  sky: { label: "Sky", main: "#2F6A9E", bright: "#3E7CB1" },
  violet: { label: "Violet", main: "#5B4BD0", bright: "#6C5CE7" },
};

export const usePrefsStore = create((set) => ({
  accentKey: "amber",
  hydrated: false,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      if (saved.accentKey && ACCENTS[saved.accentKey]) set({ accentKey: saved.accentKey });
    } catch {
      // Unreadable prefs fall back to defaults; never block app start.
    }
    set({ hydrated: true });
  },

  setAccent: (accentKey) => {
    if (!ACCENTS[accentKey]) return;
    set({ accentKey });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ accentKey })).catch(() => {});
  },
}));

/** The currently selected accent palette. Re-renders when the user changes it. */
export function useAccent() {
  const key = usePrefsStore((s) => s.accentKey);
  return ACCENTS[key] ?? ACCENTS.amber;
}
