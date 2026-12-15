import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

export function IconButton({ icon: Icon, onPress, label, disabled = false, style }: { icon: LucideIcon; onPress: () => void; label: string; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, { backgroundColor: colors.surface, borderColor: colors.border, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }, style]}>
      <Icon size={20} color={colors.secondary} strokeWidth={1.8} />
    </Pressable>
  );
}

const styles = StyleSheet.create({ button: { height: 42, minWidth: 42, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' } });
