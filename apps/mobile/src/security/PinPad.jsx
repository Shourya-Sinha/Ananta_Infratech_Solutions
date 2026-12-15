import { View, Text, Pressable, StyleSheet } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { colors, spacing, radius } from "@/theme";
import { PIN_LENGTH } from "./appLock";

/** Dots + keypad for entering the app PIN. Controlled: parent owns the digits. */
export function PinDots({ value, error }) {
  return (
    <View style={styles.dots} accessibilityLabel={`${value.length} of ${PIN_LENGTH} digits entered`}>
      {Array.from({ length: PIN_LENGTH }).map((_, i) => (
        <View key={i} style={[styles.dot, i < value.length && styles.dotOn, error && styles.dotError]} />
      ))}
    </View>
  );
}

export function PinPad({ value, onChange, disabled }) {
  const press = (d) => {
    if (disabled || value.length >= PIN_LENGTH) return;
    onChange(value + d);
  };
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"];
  return (
    <View style={styles.pad}>
      {keys.map((k, i) => {
        if (k === "") return <View key={i} style={styles.key} />;
        if (k === "back") {
          return (
            <Pressable
              key={i}
              style={styles.key}
              onPress={() => !disabled && onChange(value.slice(0, -1))}
              accessibilityRole="button"
              accessibilityLabel="Delete digit"
            >
              <Ionicons name="backspace-outline" size={24} color={colors.graphite900} />
            </Pressable>
          );
        }
        return (
          <Pressable key={i} style={({ pressed }) => [styles.key, pressed && styles.keyPressed]} onPress={() => press(k)} accessibilityRole="button" accessibilityLabel={`Digit ${k}`}>
            <Text style={styles.keyText}>{k}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: "row", justifyContent: "center", gap: 16, marginVertical: spacing.lg },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.graphite300 },
  dotOn: { backgroundColor: colors.graphite900, borderColor: colors.graphite900 },
  dotError: { borderColor: colors.rust, backgroundColor: colors.rust },
  pad: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", width: 270, alignSelf: "center" },
  key: { width: 90, height: 66, alignItems: "center", justifyContent: "center", borderRadius: radius.lg },
  keyPressed: { backgroundColor: colors.steel100 },
  keyText: { fontSize: 26, fontWeight: "700", color: colors.graphite900 },
});
