import { useEffect } from "react";
import { AppState } from "react-native";
import { useLockStore } from "./lockStore";

/** Re-locks sensitive screens whenever the app goes to the background. Renders nothing. */
export function AppLockWatcher() {
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background" || state === "inactive") useLockStore.getState().lock();
    });
    return () => sub.remove();
  }, []);
  return null;
}
