import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/use-app-theme';

export function SectionHeading({ title, actionLabel, onAction }: { title: string; actionLabel?: string; onAction?: () => void }) {
  const { colors } = useAppTheme();
  return <View style={styles.row}><AppText variant="section">{title}</AppText>{actionLabel && onAction ? <Pressable onPress={onAction} accessibilityRole="button" style={styles.action}><AppText style={[styles.actionText, { color: colors.accent }]}>{actionLabel}</AppText><ArrowRight size={15} color={colors.accent} strokeWidth={1.8} /></Pressable> : null}</View>;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 }, action: { flexDirection: 'row', alignItems: 'center', gap: 5 }, actionText: { fontSize: 13, fontWeight: '500' } });
