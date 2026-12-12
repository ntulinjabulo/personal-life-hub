import { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/use-app-theme';

type Props = PropsWithChildren<{ visible: boolean; title: string; onClose: () => void; onSubmit: () => void; submitLabel: string; disabled?: boolean }>;

export function FormModal({ visible, title, onClose, onSubmit, submitLabel, disabled = false, children }: Props) {
  const { colors } = useAppTheme();
  const desktopWeb = Platform.OS === 'web';
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.overlay, desktopWeb && styles.webOverlay]}>
        <Pressable accessibilityLabel="Close dialog" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={[styles.sheet, desktopWeb && styles.webSheet, { backgroundColor: colors.background }]}>
          <View style={styles.header}><Text style={[styles.title, { color: colors.text }]}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={[styles.close, { backgroundColor: colors.surfaceMuted }]}><X size={18} color={colors.secondary} /></Pressable></View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.fields}>{children}</ScrollView>
          <View style={styles.footer}><AppButton label="Cancel" variant="outline" onPress={onClose} style={styles.cancel} /><AppButton label={submitLabel} onPress={onSubmit} disabled={disabled} style={styles.submit} /></View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.28)' },
  webOverlay: { justifyContent: 'center', padding: 24 },
  sheet: { maxHeight: '88%', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 22, paddingTop: 20, paddingBottom: 28 },
  webSheet: { width: '100%', maxWidth: 520, alignSelf: 'center', borderRadius: 26 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  title: { fontSize: 20, fontWeight: '600' },
  close: { width: 36, height: 36, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  fields: { paddingBottom: 6 },
  footer: { flexDirection: 'row', gap: 10, paddingTop: 12 },
  cancel: { flex: 1 },
  submit: { flex: 1 },
});
