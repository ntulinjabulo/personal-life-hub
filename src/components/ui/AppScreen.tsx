import { PropsWithChildren } from 'react';
import { useSegments } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleProp, StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/hooks/use-app-theme';

type Props = PropsWithChildren<{ contentStyle?: StyleProp<ViewStyle>; scroll?: boolean }>;

export function AppScreen({ children, contentStyle, scroll = true }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const { width } = useWindowDimensions();
  const desktopWeb = Platform.OS === 'web' && width >= 900;
  const responsiveContent = desktopWeb ? styles.desktopContent : null;
  // Tab screens already sit above the tab bar, which reserves the Android
  // navigation bar area. Standalone screens need to reserve it themselves.
  const inTabs = segments[0] === '(tabs)';
  const bottomPadding = 34 + (inTabs ? 0 : insets.bottom);

  return (
    // Android runs edge-to-edge, so the window no longer resizes for the
    // keyboard. Pad the screen ourselves so focused inputs stay visible.
    <KeyboardAvoidingView behavior="padding" style={[styles.safe, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {scroll ? (
          <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.content, responsiveContent, contentStyle, { paddingBottom: bottomPadding }]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : <View style={[styles.content, responsiveContent, contentStyle, { paddingBottom: bottomPadding }]}>{children}</View>}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 34, width: '100%', maxWidth: 620, alignSelf: 'center' },
  desktopContent: { paddingHorizontal: 32, maxWidth: 840, paddingTop: 32 },
});
