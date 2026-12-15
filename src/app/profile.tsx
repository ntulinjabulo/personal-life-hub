import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Bell, Lock, Pencil, UserRound } from 'lucide-react-native';
import { Alert, Linking, StyleSheet, Switch, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { BackHeader } from '@/components/ui/BackHeader';
import { FormModal } from '@/components/ui/FormModal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { useAppTheme, ThemeMode } from '@/hooks/use-app-theme';
import { useHubData } from '@/hooks/use-hub-data';
import { ensureNotificationPermission, getNotificationPermissionStatus, notificationsSupported } from '@/services/notifications';
import { getLockCapability } from '@/services/biometrics';

const themeOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

export default function ProfileScreen() {
  const { colors, mode, setMode } = useAppTheme();
  const { data, setDisplayName, setAppLock } = useHubData();
  const [showNameForm, setShowNameForm] = useState(false);
  const [nameDraft, setNameDraft] = useState(data.displayName);
  const [remindersOn, setRemindersOn] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    getNotificationPermissionStatus().then((granted) => { if (active) setRemindersOn(granted); }).catch(() => {});
    return () => { active = false; };
  }, []));

  async function enableReminders() {
    if (!notificationsSupported) return;
    const granted = await ensureNotificationPermission();
    setRemindersOn(granted);
    if (!granted) {
      Alert.alert('Notifications are still off', 'Allow notifications for Life Hub in Android settings, then come back to this screen.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => { void Linking.openSettings(); } },
      ]);
    }
  }

  async function toggleAppLock(next: boolean) {
    if (!next) {
      setAppLock(false);
      return;
    }
    let capability;
    try {
      capability = await getLockCapability();
    } catch {
      Alert.alert('App lock is unavailable', 'This phone could not start the system security check. Try again after restarting the app.');
      return;
    }
    if (!capability.available) {
      Alert.alert('Set up a screen lock first', 'Add a fingerprint, face unlock or PIN in your phone settings. Life Hub uses the same check your bank does.');
      return;
    }
    setAppLock(true);
    Alert.alert('App lock is on', `Life Hub will ask for your ${capability.method} or device PIN the next time you open it or return from the background.`);
  }

  function saveName() {
    setDisplayName(nameDraft);
    setShowNameForm(false);
  }

  function editName() {
    setNameDraft(data.displayName);
    setShowNameForm(true);
  }

  return (
    <>
      <AppScreen>
        <BackHeader title="Profile" />
        <View style={styles.identity}><View style={[styles.avatar, { backgroundColor: colors.accentSoft }]}><UserRound size={24} color={colors.accent} strokeWidth={1.8} /></View><View style={styles.identityCopy}><AppText style={styles.name}>{data.displayName || 'Your profile'}</AppText><AppText variant="muted">Personal account · stored on this device</AppText></View></View>
        <AppText variant="section" style={styles.section}>Personal details</AppText>
        <AppCard style={styles.detailCard}><View style={styles.detailRow}><View style={styles.identityCopy}><AppText variant="muted">Display name</AppText><AppText style={styles.detailValue}>{data.displayName || 'Not set'}</AppText></View><AppButton label="Edit" icon={Pencil} variant="ghost" onPress={editName} /></View></AppCard>
        <AppText variant="section" style={styles.section}>Appearance</AppText>
        <AppCard style={styles.themeCard}><AppText style={styles.themeTitle}>Theme</AppText><AppText variant="muted" style={styles.themeHelp}>Choose how Life Hub looks on this device.</AppText><SegmentedControl value={mode} options={[...themeOptions]} onChange={(value: ThemeMode) => setMode(value)} /></AppCard>
        <AppText variant="section" style={styles.section}>Security</AppText>
        <AppCard style={styles.securityCard}>
          <View style={styles.securityRow}>
            <View style={[styles.reminderIcon, { backgroundColor: colors.accentSoft }]}><Lock size={18} color={colors.accent} strokeWidth={1.8} /></View>
            <View style={styles.identityCopy}>
              <AppText style={styles.themeTitle}>App lock</AppText>
              <AppText variant="muted">Ask for your fingerprint, face or device PIN when Life Hub opens or returns from the background.</AppText>
            </View>
            <Switch
              value={data.appLock}
              onValueChange={(value) => { void toggleAppLock(value); }}
              accessibilityLabel="App lock"
              trackColor={{ false: colors.border, true: colors.accent }}
            />
          </View>
        </AppCard>
        <AppText variant="section" style={styles.section}>Reminders</AppText>
        <AppCard style={styles.reminderCard}>
          <View style={styles.reminderTop}>
            <View style={[styles.reminderIcon, { backgroundColor: colors.accentSoft }]}><Bell size={18} color={colors.accent} strokeWidth={1.8} /></View>
            <View style={styles.identityCopy}>
              <AppText style={styles.themeTitle}>Task reminders</AppText>
              <AppText variant="muted">{remindersOn ? 'Notifications are on for this device.' : 'Turn on notifications to get task alerts.'}</AppText>
            </View>
          </View>
          <AppButton label={remindersOn ? 'Manage in settings' : 'Enable notifications'} variant={remindersOn ? 'outline' : 'primary'} onPress={remindersOn ? () => { void Linking.openSettings(); } : enableReminders} />
        </AppCard>
        <AppCard style={styles.infoCard}><AppText style={styles.themeTitle}>Your data</AppText><AppText variant="muted" style={styles.infoText}>Entries are stored on this device without encryption. App lock hides the app behind your phone security check, but it does not encrypt the stored file. Sign-in, syncing, and bank connections aren’t available yet.</AppText></AppCard>
      </AppScreen>
      <FormModal visible={showNameForm} title="Edit display name" onClose={() => setShowNameForm(false)} onSubmit={saveName} submitLabel="Save">
        <TextField autoFocus label="Name" value={nameDraft} onChangeText={setNameDraft} placeholder="How should we address you?" returnKeyType="done" onSubmitEditing={saveName} />
      </FormModal>
    </>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 30 }, avatar: { width: 54, height: 54, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }, identityCopy: { flex: 1, gap: 4 }, name: { fontSize: 17, fontWeight: '600' }, section: { marginBottom: 12, marginTop: 4 },
  detailCard: { paddingVertical: 5, marginBottom: 25 }, detailRow: { minHeight: 65, flexDirection: 'row', alignItems: 'center' }, detailValue: { fontSize: 14, fontWeight: '500', marginTop: 4 },
  themeCard: { padding: 15, marginBottom: 25 }, themeTitle: { fontSize: 14, fontWeight: '600' }, themeHelp: { marginTop: 5, marginBottom: 14, lineHeight: 17 },
  reminderCard: { padding: 15, marginBottom: 25 }, reminderTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }, reminderIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  securityCard: { padding: 15, marginBottom: 25 }, securityRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  infoCard: { padding: 15 }, infoText: { marginTop: 7, lineHeight: 18 },
});
