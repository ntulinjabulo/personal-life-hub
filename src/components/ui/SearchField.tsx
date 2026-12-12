import { Search, X } from 'lucide-react-native';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

export function SearchField({ value, onChangeText, placeholder = 'Search' }: { value: string; onChangeText: (value: string) => void; placeholder?: string }) {
  const { colors } = useAppTheme();
  return <View style={[styles.field, { backgroundColor: colors.surface, borderColor: colors.border }]}><Search size={17} color={colors.secondary} strokeWidth={1.8} /><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.secondary} returnKeyType="search" style={[styles.input, { color: colors.text }]} accessibilityLabel={placeholder} />{value ? <Pressable onPress={() => onChangeText('')} accessibilityRole="button" accessibilityLabel="Clear search" style={styles.clear}><X size={16} color={colors.secondary} /></Pressable> : null}</View>;
}

const styles = StyleSheet.create({ field: { minHeight: 46, borderWidth: 1, borderRadius: 14, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 22 }, input: { flex: 1, fontSize: 13, paddingVertical: 9 }, clear: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' } });
