import { Text, StyleSheet } from "react-native";
import { APP_VERSION } from "@/lib/version";
import { colors, spacing } from "@/theme";

/** Small "Version x.y.z" line so users (and support) always know which APK they run. */
export function AppVersion({ dark = false, style }) {
  return (
    <Text style={[styles.text, { color: dark ? "rgba(255,255,255,0.5)" : colors.graphite300 }, style]} accessibilityLabel={`App version ${APP_VERSION}`}>
      Version {APP_VERSION}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 11, fontWeight: "700", textAlign: "center", marginTop: spacing.xs, letterSpacing: 0.3 },
});
