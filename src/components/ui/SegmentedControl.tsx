import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

export function SegmentedControl<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  const { colors } = useAppTheme();
  return <View style={[styles.track, { backgroundColor: colors.surfaceMuted }]}>{options.map((option) => { const selected = option.value === value; return <Pressable key={option.value} onPress={() => onChange(option.value)} accessibilityRole="radio" accessibilityState={{ checked: selected }} style={[styles.option, selected && { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.label, { color: selected ? colors.text : colors.secondary }]}>{option.label}</Text></Pressable>; })}</View>;
}

const styles = StyleSheet.create({ track: { minHeight: 44, borderRadius: 14, padding: 4, flexDirection: 'row', gap: 3 }, option: { flex: 1, borderWidth: 1, borderColor: 'transparent', borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, label: { fontSize: 12, fontWeight: '500' } });
