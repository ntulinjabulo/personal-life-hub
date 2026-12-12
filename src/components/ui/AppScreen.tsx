import { PropsWithChildren } from 'react';
import { Platform, ScrollView, StyleProp, StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/hooks/use-app-theme';

type Props = PropsWithChildren<{ contentStyle?: StyleProp<ViewStyle>; scroll?: boolean }>;

export function AppScreen({ children, contentStyle, scroll = true }: Props) {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const desktopWeb = Platform.OS === 'web' && width >= 900;
  const responsiveContent = desktopWeb ? styles.desktopContent : null;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      {scroll ? (
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.content, responsiveContent, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : <View style={[styles.content, responsiveContent, contentStyle]}>{children}</View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 34, width: '100%', maxWidth: 620, alignSelf: 'center' },
  desktopContent: { paddingHorizontal: 32, maxWidth: 840, paddingTop: 32 },
});
