import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/use-app-theme';

export function EmptyState({ icon: Icon, title, detail }: { icon: LucideIcon; title: string; detail: string }) {
  const { colors } = useAppTheme();
  return <View style={styles.container}><View style={[styles.icon, { backgroundColor: colors.accentSoft }]}><Icon size={20} color={colors.accent} strokeWidth={1.8} /></View><AppText style={styles.title}>{title}</AppText><AppText variant="muted" style={styles.detail}>{detail}</AppText></View>;
}

const styles = StyleSheet.create({ container: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 34 }, icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }, title: { fontSize: 14, fontWeight: '600', marginBottom: 5 }, detail: { textAlign: 'center', lineHeight: 18 } });
