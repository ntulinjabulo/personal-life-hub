import { useRouter, type Href } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, UserRound } from 'lucide-react-native';
import { IconButton } from '@/components/ui/IconButton';
import { useAppTheme } from '@/hooks/use-app-theme';

export function BackHeader({ title, fallbackHref = '/(tabs)' }: { title: string; fallbackHref?: Href }) {
  const router = useRouter();
  const { colors } = useAppTheme();
  return <View style={styles.row}><IconButton icon={ArrowLeft} label="Go back" onPress={() => router.canGoBack() ? router.back() : router.replace(fallbackHref)} /><Text style={[styles.title, { color: colors.text }]}>{title}</Text>{Platform.OS === 'web' && title !== 'Profile' ? <IconButton icon={UserRound} label="Open profile" onPress={() => router.push('/profile')} /> : <View style={styles.spacer} />}</View>;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 23 }, title: { flex: 1, fontSize: 17, fontWeight: '600' }, spacer: { width: 42 } });
