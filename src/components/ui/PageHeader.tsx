import { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { UserRound } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle?: string; action?: ReactNode }) {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <View style={styles.copy}>
        <AppText variant="eyebrow">{eyebrow}</AppText>
        <AppText variant="title">{title}</AppText>
        {subtitle ? <AppText variant="subtitle" style={styles.subtitle}>{subtitle}</AppText> : null}
      </View>
      {action}
      {Platform.OS === 'web' ? <IconButton icon={UserRound} label="Open profile" onPress={() => router.push('/profile')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ container: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }, copy: { flex: 1 }, subtitle: { marginTop: 6 } });
