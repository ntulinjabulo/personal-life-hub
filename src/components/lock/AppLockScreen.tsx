import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/use-app-theme';
import { authenticateForAppLock } from '@/services/biometrics';

type Props = { onUnlock: () => void; onDisable: () => void };

export function AppLockScreen({ onUnlock, onDisable }: Props) {
  const { colors } = useAppTheme();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [noCredentials, setNoCredentials] = useState(false);
  const [prompted, setPrompted] = useState(false);

  async function unlock() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await authenticateForAppLock();
      if (result.success) {
        onUnlock();
        return;
      }
      switch (result.error) {
        case 'user_cancel':
        case 'system_cancel':
        case 'app_cancel':
          return;
        case 'lockout':
          setMessage('Too many attempts. Use your device PIN to unlock.');
          return;
        case 'not_enrolled':
        case 'passcode_not_set':
        case 'not_available':
          setNoCredentials(true);
          setMessage('No fingerprint, face or PIN is set up on this phone. Add one in your phone settings, or turn off app lock.');
          return;
        default:
          setMessage('We could not verify it is you. Try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  function promptOnce() {
    if (prompted) return;
    setPrompted(true);
    void unlock();
  }

  return (
    <Modal visible transparent={false} animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {}}>
      <View style={[styles.root, { backgroundColor: colors.background }]} onLayout={promptOnce}>
        <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
          <Lock size={26} color={colors.accent} strokeWidth={1.7} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Life Hub is locked</Text>
        <Text style={[styles.subtitle, { color: colors.secondary }]}>
          Unlock with your fingerprint, face or device PIN to continue.
        </Text>
        {message ? <Text style={[styles.message, { color: colors.danger }]}>{message}</Text> : null}
        <AppButton label="Unlock" onPress={() => { void unlock(); }} loading={busy} disabled={busy} style={styles.button} />
        {noCredentials ? (
          <Pressable onPress={onDisable} accessibilityRole="button" style={styles.disable}>
            <Text style={[styles.disableLabel, { color: colors.secondary }]}>Turn off app lock</Text>
          </Pressable>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 34 },
  badge: { width: 62, height: 62, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  title: { fontSize: 22, fontWeight: '600', letterSpacing: -0.4, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 280 },
  message: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 14, maxWidth: 300 },
  button: { marginTop: 26, minWidth: 180 },
  disable: { marginTop: 18, padding: 10 },
  disableLabel: { fontSize: 12, textDecorationLine: 'underline' },
});
