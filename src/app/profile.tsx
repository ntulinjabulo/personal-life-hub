import { useState } from 'react';
import { Pencil, UserRound } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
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

const themeOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

export default function ProfileScreen() {
  const { colors, mode, setMode } = useAppTheme();
  const { data, setDisplayName } = useHubData();
  const [showNameForm, setShowNameForm] = useState(false);
  const [nameDraft, setNameDraft] = useState(data.displayName);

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
        <AppCard style={styles.infoCard}><AppText style={styles.themeTitle}>Your data</AppText><AppText variant="muted" style={styles.infoText}>This prototype saves sample entries in unencrypted device storage. Use sample values only until we add sign-in and secure storage. No backend or bank account is connected.</AppText></AppCard>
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
  themeCard: { padding: 15, marginBottom: 17 }, themeTitle: { fontSize: 14, fontWeight: '600' }, themeHelp: { marginTop: 5, marginBottom: 14, lineHeight: 17 }, infoCard: { padding: 15 }, infoText: { marginTop: 7, lineHeight: 18 },
});
