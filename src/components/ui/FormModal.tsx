import { PropsWithChildren, useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/use-app-theme';

type Props = PropsWithChildren<{ visible: boolean; title: string; onClose: () => void; onSubmit: () => void; submitLabel: string; disabled?: boolean; submitting?: boolean }>;

export function FormModal({ visible, title, onClose, onSubmit, submitLabel, disabled = false, submitting = false, children }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const desktopWeb = Platform.OS === 'web';

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSubscription = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => { showSubscription.remove(); hideSubscription.remove(); };
  }, []);

  // The sheet is anchored to the bottom of the edge-to-edge window, so it has
  // to reserve the Android navigation bar itself. When the keyboard is open
  // the sheet already sits above it and the inset would double up.
  const sheetBottomPadding = keyboardVisible ? 18 : 18 + Math.max(insets.bottom, 8);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      {/* Android is edge-to-edge, so the window does not resize for the
          keyboard. Without a behavior the sheet (and its focused input) stays
          hidden behind the keyboard. */}
      <KeyboardAvoidingView behavior="padding" style={[styles.overlay, desktopWeb && styles.webOverlay]}>
        <Pressable accessibilityLabel="Close dialog" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={[styles.sheet, desktopWeb && styles.webSheet, { backgroundColor: colors.background, paddingBottom: sheetBottomPadding }]}>
          <View style={styles.header}><Text style={[styles.title, { color: colors.text }]}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={[styles.close, { backgroundColor: colors.surfaceMuted }]}><X size={18} color={colors.secondary} /></Pressable></View>
          <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.fields}>{children}</ScrollView>
          <View style={styles.footer}><AppButton label="Cancel" variant="outline" onPress={onClose} style={styles.cancel} /><AppButton label={submitLabel} onPress={onSubmit} disabled={disabled} loading={submitting} style={styles.submit} /></View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.28)' },
  webOverlay: { justifyContent: 'center', padding: 24 },
  sheet: { maxHeight: '88%', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 22, paddingTop: 20 },
  webSheet: { width: '100%', maxWidth: 520, alignSelf: 'center', borderRadius: 26 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  title: { fontSize: 20, fontWeight: '600' },
  close: { width: 36, height: 36, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  fields: { paddingBottom: 6 },
  footer: { flexDirection: 'row', gap: 10, paddingTop: 12 },
  cancel: { flex: 1 },
  submit: { flex: 1 },
});
