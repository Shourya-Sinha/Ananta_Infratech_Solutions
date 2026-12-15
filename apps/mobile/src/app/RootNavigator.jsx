import { NavigationContainer } from "@react-navigation/native";
import { toast } from "@/components/Toast";
import { View, ActivityIndicator } from "react-native";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { AuthNavigator } from "./AuthNavigator";
import { ManagerNavigator } from "./ManagerNavigator";
import { AdminNavigator } from "./AdminNavigator";
import { WorkerOnboardingGate } from "./WorkerOnboardingGate";
import { OfflineAttendanceQueue } from "@/offline/attendanceQueue";
import { registerForPushNotifications, subscribeToForegroundMessages } from "@/lib/pushNotifications";
import { colors } from "@/theme";
import { usePrefsStore } from "@/stores/prefsStore";
import { AppLockWatcher } from "@/security/AppLockWatcher";

export function RootNavigator() {
  const { accessToken, user, hydrated, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate();
    // Saved accent colour (Settings) is applied before the first screen paints.
    usePrefsStore.getState().hydrate();
  }, [hydrate]);

  // Attempt an offline-queue sync on app launch, in case actions were queued
  // during a previous session that ended while still offline (spec §45).
  useEffect(() => {
    if (accessToken) OfflineAttendanceQueue.syncPending();
  }, [accessToken]);

  // Register for push notifications once we have a valid session. Runs on
  // every launch with a token present; registerForPushNotifications() is an
  // idempotent upsert on the backend so this is safe to repeat.
  useEffect(() => {
    if (accessToken && user) registerForPushNotifications();
  }, [accessToken, user]);

  // FCM doesn't automatically display a system notification while the app
  // is in the foreground on either platform — surface it ourselves.
  useEffect(() => {
    const unsubscribe = subscribeToForegroundMessages((content) => {
      const title = content?.title ?? "New notification";
      const body = content?.body ?? "";
      toast.info(title, body);
    });
    return unsubscribe;
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.paper }}>
        <ActivityIndicator color={colors.amber} size="large" />
      </View>);

  }

  return (
    <NavigationContainer>
      <AppLockWatcher />
      {!accessToken || !user ?
      <AuthNavigator /> :
      (user.baseRole ?? user.role) === "SUPER_ADMIN" ?
      // Admin: full mobile admin (any site) — never the worker flow.
      <AdminNavigator /> :
      (user.baseRole ?? user.role) === "MANAGER" ?
      <ManagerNavigator /> :

      <WorkerOnboardingGate />
      }
    </NavigationContainer>);

}