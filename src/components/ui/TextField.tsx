import { KeyboardTypeOptions, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

type Props = Omit<TextInputProps, 'value' | 'onChangeText'> & { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: KeyboardTypeOptions };

export function TextField({ label, value, onChangeText, keyboardType = 'default', ...props }: Props) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput {...props} value={value} onChangeText={onChangeText} keyboardType={keyboardType} placeholderTextColor={colors.secondary} style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { gap: 7, marginBottom: 15 }, label: { fontSize: 12, fontWeight: '600' }, input: { minHeight: 48, paddingHorizontal: 13, borderRadius: 13, borderWidth: 1, fontSize: 14 } });
