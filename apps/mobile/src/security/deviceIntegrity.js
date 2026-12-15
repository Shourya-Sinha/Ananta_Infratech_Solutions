import JailMonkey from "jail-monkey";

/**
 * Root / tamper detection. Enforced only in RELEASE builds, so developer phones,
 * emulators and Metro debugging keep working. A failed check hides salary and
 * finance data on this device; the rest of the app still works.
 */
export const ENFORCE_DEVICE_INTEGRITY = !__DEV__;

let cached = null;

export async function checkDeviceIntegrity() {
  if (cached) return cached;
  if (!ENFORCE_DEVICE_INTEGRITY) {
    cached = { enforced: false, compromised: false, reasons: [] };
    return cached;
  }
  const reasons = [];
  try {
    if (JailMonkey.isJailBroken()) reasons.push("rooted or modified system");
    if (JailMonkey.hookDetected()) reasons.push("hooking or instrumentation tools");
    if (await JailMonkey.isDebuggedMode()) reasons.push("debugger attached");
  } catch {
    // Fail closed: if the check itself cannot run, do not show salary data.
    reasons.push("device could not be verified");
  }
  cached = { enforced: true, compromised: reasons.length > 0, reasons };
  return cached;
}
