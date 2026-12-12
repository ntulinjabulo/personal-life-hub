import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

export function IconButton({ icon: Icon, onPress, label, style }: { icon: LucideIcon; onPress: () => void; label: string; style?: StyleProp<ViewStyle> }) {
  const { colors } = useAppTheme();
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.button, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }, style]}><Icon size={20} color={colors.secondary} strokeWidth={1.8} /></Pressable>;
}

const styles = StyleSheet.create({ button: { height: 42, minWidth: 42, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' } });
