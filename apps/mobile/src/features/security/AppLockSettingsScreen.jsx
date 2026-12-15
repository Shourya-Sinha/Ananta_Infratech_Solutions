import { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, Pressable, Switch } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Card, Button, ScreenHeader } from "@/components/ui";
import { toast } from "@/components/Toast";
import { PinDots, PinPad } from "@/security/PinPad";
import * as AppLock from "@/security/appLock";
import { checkDeviceIntegrity } from "@/security/deviceIntegrity";
import { useLockStore } from "@/security/lockStore";
import { colors, spacing } from "@/theme";

/**
 * App lock settings: change PIN, fingerprint unlock, and device status.
 * Any change that weakens protection (turning on fingerprint, changing the PIN)
 * first asks for the current PIN.
 */
export function AppLockSettingsScreen() {
  const [hasPin, setHasPin] = useState(false);
  const [bioAvail, setBioAvail] = useState(false);
  const [bioOn, setBioOn] = useState(false);
  const [integrity, setIntegrity] = useState(null);
  // mode: idle | verifyForChange | newPin | confirmPin | verifyForBio
  const [mode, setMode] = useState("idle");
  const [digits, setDigits] = useState("");
  const [newPin, setNewPin] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    setHasPin(await AppLock.hasPin());
    setBioAvail(await AppLock.biometricAvailable());
    setBioOn(await AppLock.isBiometricEnabled());
  };

  useEffect(() => {
    refresh();
    checkDeviceIntegrity().then(setIntegrity);
  }, []);

  const reset = () => {
    setMode("idle");
    setDigits("");
    setNewPin("");
    setError(false);
  };

  const startChangePin = () => {
    reset();
    setMode(hasPin ? "verifyForChange" : "newPin");
  };

  const onDigits = async (v) => {
    setError(false);
    setDigits(v);
    if (v.length !== AppLock.PIN_LENGTH) return;
    setBusy(true);
    try {
      if (mode === "verifyForChange" || mode === "verifyForBio") {
        const r = await AppLock.verifyPin(v);
        if (!r.ok) {
          setError(true);
          setDigits("");
          toast.error("Wrong PIN", r.lockedSeconds ? `Wait ${r.lockedSeconds} seconds.` : `${r.attemptsLeft} tries left.`);
          return;
        }
        if (mode === "verifyForBio") {
          await AppLock.enableBiometric();
          toast.success("Fingerprint unlock is on");
          reset();
          refresh();
          return;
        }
        setMode("newPin");
        setDigits("");
        return;
      }
      if (mode === "newPin") {
        setNewPin(v);
        setMode("confirmPin");
        setDigits("");
        return;
      }
      if (mode === "confirmPin") {
        if (v !== newPin) {
          setError(true);
          setDigits("");
          setMode("newPin");
          toast.warning("PINs did not match", "Enter the new PIN again.");
          return;
        }
        await AppLock.setPin(v);
        toast.success("PIN updated");
        useLockStore.getState().lock();
        reset();
        refresh();
      }
    } catch (e) {
      toast.error("Something went wrong", e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleBio = async (next) => {
    if (!next) {
      await AppLock.disableBiometric();
      toast.info("Fingerprint unlock is off");
      refresh();
      return;
    }
    if (!hasPin) return toast.warning("Set a PIN first", "Create your PIN, then turn on fingerprint.");
    setMode("verifyForBio");
    setDigits("");
    setError(false);
  };

  const prompt = {
    verifyForChange: "Enter your current PIN",
    verifyForBio: "Enter your PIN to turn on fingerprint",
    newPin: hasPin ? "Enter your new PIN" : "Create a 4-digit PIN",
    confirmPin: "Enter the new PIN again",
  }[mode];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ScreenHeader title="App lock" subtitle="Protects salary and finance screens on this phone" />

      {integrity?.enforced && integrity.compromised && (
        <Card style={styles.warn}>
          <Ionicons name="warning-outline" size={18} color={colors.rust} />
          <Text style={styles.warnText}>This phone appears rooted or modified, so salary and finance are hidden here.</Text>
        </Card>
      )}

      <Card>
        <Row icon="keypad-outline" label={hasPin ? "PIN is set" : "No PIN yet"} sub={hasPin ? "4 digits" : "Create one to protect salary"} />
        {mode === "idle" && (
          <Button title={hasPin ? "Change PIN" : "Create PIN"} variant="primary" onPress={startChangePin} />
        )}
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.switchRow}>
          <Ionicons name="finger-print" size={22} color={colors.teal} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>Fingerprint unlock</Text>
            <Text style={styles.rowSub}>{bioAvail ? "Use your fingerprint instead of typing the PIN" : "No fingerprint enrolled on this phone"}</Text>
          </View>
          <Switch value={bioOn} disabled={!bioAvail || mode !== "idle"} onValueChange={toggleBio} trackColor={{ true: colors.teal }} />
        </View>
      </Card>

      {mode !== "idle" && (
        <Card style={{ marginTop: spacing.md, alignItems: "center" }}>
          <Text style={styles.prompt}>{prompt}</Text>
          <PinDots value={digits} error={error} />
          <PinPad value={digits} disabled={busy} onChange={onDigits} />
          <Pressable onPress={reset} style={styles.cancel} accessibilityRole="button">
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </Card>
      )}

      <Card style={{ marginTop: spacing.md }}>
        <Row icon="shield-checkmark-outline" label="Device check" sub={integrity?.enforced ? (integrity.compromised ? "Restricted" : "Standard phone") : "Checks run in release builds only"} />
        <Text style={styles.note}>
          Screenshots and screen recording are blocked on salary and finance screens. Forgot your PIN? Sign out and sign in again to set a new one.
        </Text>
      </Card>
    </ScrollView>
  );
}

function Row({ icon, label, sub }) {
  return (
    <View style={styles.switchRow}>
      <Ionicons name={icon} size={22} color={colors.amber} />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.lg, paddingBottom: 120 },
  switchRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.sm },
  rowLabel: { fontSize: 15, fontWeight: "800", color: colors.graphite900 },
  rowSub: { fontSize: 12, color: colors.graphite500, marginTop: 2 },
  prompt: { fontSize: 15, fontWeight: "800", color: colors.graphite900, marginBottom: spacing.sm },
  cancel: { marginTop: spacing.md, padding: spacing.sm },
  cancelText: { color: colors.graphite500, fontWeight: "700" },
  warn: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.md, borderLeftWidth: 4, borderLeftColor: colors.rust },
  warnText: { flex: 1, fontSize: 13, color: colors.graphite900 },
  note: { fontSize: 12, color: colors.graphite500, marginTop: spacing.sm, lineHeight: 17 },
});
