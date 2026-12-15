import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { ActivityIndicator, View } from 'react-native';
import { AppLockScreen } from '@/components/lock/AppLockScreen';
import { AppThemeProvider, useAppTheme } from '@/hooks/use-app-theme';
import { useAppLock } from '@/hooks/use-app-lock';
import { HubDataProvider, useHubData } from '@/hooks/use-hub-data';
import { notificationsSupported, setupNotifications } from '@/services/notifications';

function NotificationObserver() {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!response) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    Notifications.clearLastNotificationResponse();
    router.push('/(tabs)/tasks');
  }, [response]);

  return null;
}

function AppShell() {
  const { colors, isDark } = useAppTheme();
  const { data, setAppLock } = useHubData();
  const { locked, unlock } = useAppLock(data.appLock);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {notificationsSupported ? <NotificationObserver /> : null}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="lists/[listId]" />
        <Stack.Screen name="goals/[goalId]" />
        <Stack.Screen name="activity" />
      </Stack>
      {locked ? <AppLockScreen onUnlock={unlock} onDisable={() => setAppLock(false)} /> : null}
    </>
  );
}

function AppNavigation() {
  const { colors, isDark } = useAppTheme();
  const { loaded } = useHubData();

  useEffect(() => {
    if (notificationsSupported) setupNotifications().catch(() => {});
  }, []);

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return <AppShell />;
}

export default function RootLayout() {
  return <AppThemeProvider><HubDataProvider><AppNavigation /></HubDataProvider></AppThemeProvider>;
}
