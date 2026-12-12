import { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

type Variant = 'title' | 'subtitle' | 'body' | 'muted' | 'eyebrow' | 'section';
type Props = PropsWithChildren<TextProps & { variant?: Variant; style?: StyleProp<TextStyle> }>;

export function AppText({ variant = 'body', style, children, ...props }: Props) {
  const { colors } = useAppTheme();
  const color = variant === 'muted' || variant === 'eyebrow' ? colors.secondary : colors.text;
  return <Text {...props} style={[styles[variant], { color }, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '600', letterSpacing: -0.7 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 14 },
  muted: { fontSize: 12 },
  eyebrow: { fontSize: 13, marginBottom: 7 },
  section: { fontSize: 18, fontWeight: '600', letterSpacing: -0.3 },
});
