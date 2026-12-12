import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppThemeProvider, useAppTheme } from '@/hooks/use-app-theme';
import { HubDataProvider } from '@/hooks/use-hub-data';

function AppNavigation() {
  const { colors, isDark } = useAppTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="lists/[listId]" />
        <Stack.Screen name="goals/[goalId]" />
        <Stack.Screen name="activity" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return <AppThemeProvider><HubDataProvider><AppNavigation /></HubDataProvider></AppThemeProvider>;
}
