import { useCallback, useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet, Pressable } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useFocusEffect } from "@react-navigation/native";
import { enabled as setScreenshotProtection } from "react-native-screenshot-prevent";
import { Button, Card } from "@/components/ui";
import { toast } from "@/components/Toast";
import { useLogout } from "@/features/auth/api";
import { colors, spacing } from "@/theme";
import { checkDeviceIntegrity } from "./deviceIntegrity";
import * as AppLock from "./appLock";
import { useLockStore, SESSION_MS } from "./lockStore";
import { PinDots, PinPad } from "./PinPad";

/**
 * Wraps salary / finance screens:
 *  1. Blocks the screen on a compromised device (release builds only).
 *  2. Asks the user to set a PIN the first time.
 *  3. Asks for the PIN (or fingerprint) before showing data.
 *  4. Turns on screenshot / screen-recording protection while the screen is open.
 */
export function SensitiveGate({ children }) {
  const [integrity, setIntegrity] = useState(null);
  const [pinState, setPinState] = useState("loading"); // loading | none | set
  const [bioOn, setBioOn] = useState(false);
  const unlockedUntil = useLockStore((s) => s.unlockedUntil);
  const unlock = useLockStore((s) => s.unlock);
  const unlocked = unlockedUntil > Date.now();

  useEffect(() => {
    (async () => {
      setIntegrity(await checkDeviceIntegrity());
      setPinState((await AppLock.hasPin()) ? "set" : "none");
      setBioOn(await AppLock.isBiometricEnabled());
    })();
  }, []);

  // Screenshot and screen-recording protection while this screen is on screen.
  useFocusEffect(
    useCallback(() => {
      setScreenshotProtection(true);
      return () => setScreenshotProtection(false);
    }, [])
  );

  // Re-lock automatically after the idle session ends.
  useEffect(() => {
    if (!unlocked) return undefined;
    const t = setTimeout(() => useLockStore.getState().lock(), Math.max(unlockedUntil - Date.now(), 0));
    return () => clearTimeout(t);
  }, [unlocked, unlockedUntil]);

  if (!integrity || pinState === "loading") {
    return <Centered><ActivityIndicator color={colors.amber} size="large" /></Centered>;
  }

  if (integrity.compromised) {
    return (
      <Centered>
        <Ionicons name="shield-outline" size={44} color={colors.rust} />
        <Text style={styles.title}>Salary is not available on this device</Text>
        <Text style={styles.body}>
          For your safety, salary and finance data is hidden on devices that appear rooted or modified. Use the official
          Ananta Infratech app on a standard phone, or contact your Super Admin.
        </Text>
        <Text style={styles.reason}>Reason: {integrity.reasons.join(", ")}</Text>
      </Centered>
    );
  }

  if (unlocked) return children;

  if (pinState === "none") {
    return <SetupPin onDone={() => { setPinState("set"); unlock(); }} />;
  }

  return <EnterPin bioOn={bioOn} onUnlocked={unlock} />;
}

/** Set a PIN the first time (enter twice). */
function SetupPin({ onDone }) {
  const [first, setFirst] = useState(null);
  const [digits, setDigits] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const submit = async (value) => {
    if (first === null) {
      setFirst(value);
      setDigits("");
      return;
    }
    if (value !== first) {
      setError(true);
      setFirst(null);
      setDigits("");
      toast.warning("PINs did not match", "Start again and enter the same PIN twice.");
      return;
    }
    setSaving(true);
    try {
      await AppLock.setPin(value);
      toast.success("App lock is on", "Salary and finance now ask for your PIN.");
      onDone();
    } catch (e) {
      toast.error("Could not save PIN", e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Centered>
      <Ionicons name="lock-closed-outline" size={40} color={colors.amber} />
      <Text style={styles.title}>{first === null ? "Create a 4-digit PIN" : "Enter the PIN again"}</Text>
      <Text style={styles.body}>This PIN protects salary and finance screens on this phone.</Text>
      <PinDots value={digits} error={error} />
      <PinPad
        value={digits}
        disabled={saving}
        onChange={(v) => {
          setError(false);
          setDigits(v);
          if (v.length === AppLock.PIN_LENGTH) submit(v);
        }}
      />
    </Centered>
  );
}

/** Ask for the PIN (or fingerprint) to unlock. */
function EnterPin({ bioOn, onUnlocked }) {
  const [digits, setDigits] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);
  const logout = useLogout();

  const tryBiometric = useCallback(async () => {
    if (await AppLock.unlockWithBiometric()) onUnlocked();
  }, [onUnlocked]);

  useEffect(() => {
    if (bioOn) tryBiometric();
  }, [bioOn, tryBiometric]);

  const submit = async (value) => {
    setChecking(true);
    const r = await AppLock.verifyPin(value);
    setChecking(false);
    if (r.ok) return onUnlocked();
    setError(true);
    setDigits("");
    if (r.lockedSeconds > 0) setMessage(`Too many wrong tries. Wait ${r.lockedSeconds} seconds.`);
    else setMessage(`Wrong PIN. ${r.attemptsLeft} tries left before a short wait.`);
  };

  return (
    <Centered>
      <Ionicons name="lock-closed" size={40} color={colors.amber} />
      <Text style={styles.title}>Enter your PIN</Text>
      <Text style={styles.body}>Salary and finance are protected. Session ends after {SESSION_MS / 60000} minutes idle.</Text>
      <PinDots value={digits} error={error} />
      {!!message && <Text style={styles.error}>{message}</Text>}
      <PinPad
        value={digits}
        disabled={checking}
        onChange={(v) => {
          setError(false);
          setMessage("");
          setDigits(v);
          if (v.length === AppLock.PIN_LENGTH) submit(v);
        }}
      />
      {bioOn && (
        <Pressable onPress={tryBiometric} style={styles.bioBtn} accessibilityRole="button">
          <Ionicons name="finger-print" size={22} color={colors.amber600} />
          <Text style={styles.bioText}>Use fingerprint</Text>
        </Pressable>
      )}
      <Card style={{ marginTop: spacing.lg, width: "100%" }}>
        <Text style={styles.forgot}>Forgot your PIN? Sign out and sign in again to set a new one.</Text>
        <Button title="Sign out" variant="ghost" onPress={() => logout.mutate()} />
      </Card>
    </Centered>
  );
}

/** Turn the wrapped screen into a gated one: withSensitiveGate(Screen). */
export function withSensitiveGate(Screen) {
  function Gated(props) {
    return (
      <SensitiveGate>
        <Screen {...props} />
      </SensitiveGate>
    );
  }
  Gated.displayName = `Gated(${Screen.displayName || Screen.name || "Screen"})`;
  return Gated;
}

function Centered({ children }) {
  return <View style={styles.centered}>{children}</View>;
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, backgroundColor: colors.paper },
  title: { fontSize: 20, fontWeight: "800", color: colors.graphite900, marginTop: spacing.md, textAlign: "center" },
  body: { fontSize: 13, color: colors.graphite500, textAlign: "center", marginTop: 6, lineHeight: 19 },
  reason: { fontSize: 12, color: colors.rust, marginTop: spacing.md, textAlign: "center" },
  error: { fontSize: 13, color: colors.rust, fontWeight: "700", textAlign: "center" },
  bioBtn: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: spacing.md, padding: spacing.sm },
  bioText: { fontSize: 14, fontWeight: "700", color: colors.amber600 },
  forgot: { fontSize: 12, color: colors.graphite500, textAlign: "center", marginBottom: spacing.sm },
});
