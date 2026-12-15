import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export type LockCapability = {
  /** True when the phone can verify the owner, with biometrics or the device PIN/pattern. */
  available: boolean;
  /** Name of the strongest biometric available, for UI copy. */
  method: string;
};

export async function getLockCapability(): Promise<LockCapability> {
  if (Platform.OS === 'web') return { available: false, method: 'screen lock' };
  const [hasHardware, enrolled, level, types] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
    LocalAuthentication.getEnrolledLevelAsync(),
    LocalAuthentication.supportedAuthenticationTypesAsync(),
  ]);

  const biometrics = hasHardware && enrolled;
  const deviceCredential = level !== LocalAuthentication.SecurityLevel.NONE;

  let method = 'device PIN';
  if (biometrics) {
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) method = 'face';
    else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) method = 'fingerprint';
    else method = 'biometrics';
  }

  return { available: biometrics || deviceCredential, method };
}

/**
 * Opens the system prompt. Device PIN/pattern fallback stays enabled so the app
 * is never impossible to open, and weak biometrics (2D face unlock) are allowed
 * so features match what the phone offers in its own settings.
 */
export function authenticateForAppLock() {
  return LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock Life Hub',
    promptSubtitle: 'Confirm it is you to open your tasks, goals and money.',
    cancelLabel: 'Cancel',
    disableDeviceFallback: false,
    biometricsSecurityLevel: 'weak',
    requireConfirmation: false,
  });
}
