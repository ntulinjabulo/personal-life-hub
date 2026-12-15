import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'onAccent' | 'danger';
type Props = { label: string; onPress: () => void; icon?: LucideIcon; variant?: Variant; disabled?: boolean; loading?: boolean; style?: StyleProp<ViewStyle>; accessibilityLabel?: string };

export function AppButton({ label, onPress, icon: Icon, variant = 'primary', disabled = false, loading = false, style, accessibilityLabel }: Props) {
  const { colors } = useAppTheme();
  const filled = variant === 'primary';
  const onAccent = variant === 'onAccent';
  const quiet = variant === 'ghost';
  const danger = variant === 'danger';
  const foreground = filled || onAccent ? colors.onAccent : danger ? colors.danger : colors.accent;
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} style={({ pressed }) => [styles.button, { backgroundColor: filled ? colors.accent : variant === 'secondary' ? colors.accentSoft : onAccent ? 'rgba(255,255,255,0.14)' : 'transparent', borderColor: danger ? colors.danger : variant === 'outline' ? colors.border : 'transparent', opacity: disabled ? 0.5 : pressed ? 0.78 : 1 }, quiet && styles.quiet, style]}>
      {loading ? <ActivityIndicator size="small" color={foreground} /> : Icon ? <Icon size={17} color={foreground} strokeWidth={1.9} /> : null}
      <Text style={[styles.label, { color: foreground }, quiet && styles.quietLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({ button: { minHeight: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 15, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }, label: { fontSize: 13, fontWeight: '600' }, quiet: { borderWidth: 0, minHeight: 38, paddingHorizontal: 7 }, quietLabel: { fontWeight: '500' } });
