import * as Keychain from "react-native-keychain";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * App lock for salary and finance screens.
 *  - PIN: 4 digits, kept in the device keychain (encrypted by Android Keystore).
 *  - Fingerprint: optional; a keychain item that only releases after a biometric check.
 *  - Lockout: 5 wrong PINs locks PIN entry for 60 seconds (persisted across restarts).
 */
const PIN_SERVICE = "ananta_app_lock_pin";
const BIO_SERVICE = "ananta_app_lock_bio";
const FAIL_SERVICE = "ananta_app_lock_fails";
const BIO_FLAG_KEY = "ananta_app_lock_bio_enabled";
export const PIN_LENGTH = 4;
const MAX_TRIES = 5;
const LOCK_SECONDS = 60;

const isValidPin = (pin) => new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);

async function readFails() {
  const r = await Keychain.getGenericPassword({ service: FAIL_SERVICE });
  if (!r) return { count: 0, until: 0 };
  try {
    return JSON.parse(r.password);
  } catch {
    return { count: 0, until: 0 };
  }
}

async function writeFails(state) {
  await Keychain.setGenericPassword("fails", JSON.stringify(state), { service: FAIL_SERVICE });
}

export async function hasPin() {
  return !!(await Keychain.getGenericPassword({ service: PIN_SERVICE }));
}

export async function setPin(pin) {
  if (!isValidPin(pin)) throw new Error(`PIN must be ${PIN_LENGTH} digits`);
  await Keychain.setGenericPassword("pin", pin, {
    service: PIN_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  await writeFails({ count: 0, until: 0 });
}

/**
 * Checks the PIN. Returns { ok: true } or { ok: false, lockedSeconds, attemptsLeft }.
 */
export async function verifyPin(pin) {
  const now = Date.now();
  const fails = await readFails();
  if (fails.until > now) {
    return { ok: false, lockedSeconds: Math.ceil((fails.until - now) / 1000), attemptsLeft: 0 };
  }
  const stored = await Keychain.getGenericPassword({ service: PIN_SERVICE });
  if (stored && stored.password === pin) {
    await writeFails({ count: 0, until: 0 });
    return { ok: true };
  }
  const count = fails.count + 1;
  if (count >= MAX_TRIES) {
    await writeFails({ count: 0, until: now + LOCK_SECONDS * 1000 });
    return { ok: false, lockedSeconds: LOCK_SECONDS, attemptsLeft: 0 };
  }
  await writeFails({ count, until: 0 });
  return { ok: false, lockedSeconds: 0, attemptsLeft: MAX_TRIES - count };
}

export async function biometricAvailable() {
  try {
    return (await Keychain.getSupportedBiometryType()) != null;
  } catch {
    return false;
  }
}

export async function isBiometricEnabled() {
  return (await AsyncStorage.getItem(BIO_FLAG_KEY)) === "1";
}

/** Call only after the PIN has been verified in this session. */
export async function enableBiometric() {
  await Keychain.setGenericPassword("bio", "unlock", {
    service: BIO_SERVICE,
    accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  await AsyncStorage.setItem(BIO_FLAG_KEY, "1");
}

export async function disableBiometric() {
  await Keychain.resetGenericPassword({ service: BIO_SERVICE }).catch(() => {});
  await AsyncStorage.removeItem(BIO_FLAG_KEY);
}

/** Shows the fingerprint prompt. Resolves true only on a successful biometric check. */
export async function unlockWithBiometric() {
  try {
    const r = await Keychain.getGenericPassword({
      service: BIO_SERVICE,
      authenticationPrompt: { title: "Unlock salary", description: "Confirm your fingerprint", cancel: "Use PIN" },
    });
    return !!r;
  } catch {
    return false;
  }
}

/** Removes the PIN, fingerprint and lockout state (used on sign-out). */
export async function clearAppLock() {
  await Keychain.resetGenericPassword({ service: PIN_SERVICE }).catch(() => {});
  await Keychain.resetGenericPassword({ service: FAIL_SERVICE }).catch(() => {});
  await disableBiometric();
}
