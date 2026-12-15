import { Pressable, Text, StyleSheet } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { colors, radius, spacing } from "@/theme";

/** Returns to the guest Home tab from any guest screen. */
export function GuestHomeButton({ navigation, style }) {
  return (
    <Pressable
      onPress={() => navigation.navigate("GuestTabs", { screen: "Home" })}
      style={[styles.button, style]}
      accessibilityRole="button"
      accessibilityLabel="Go to home"
    >
      <Ionicons name="home-outline" size={16} color={colors.graphite900} />
      <Text style={styles.text}>Home</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.steel200,
    marginBottom: spacing.md,
  },
  text: { fontSize: 13, fontWeight: "700", color: colors.graphite900 },
});
