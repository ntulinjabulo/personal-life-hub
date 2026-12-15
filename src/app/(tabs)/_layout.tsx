import { Tabs } from 'expo-router';
import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { House, ListChecks, Target, Wallet } from 'lucide-react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function TabLayout() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const desktopWeb = Platform.OS === 'web' && width >= 900;
  // Keep the app controls above Android's gesture/three-button navigation area.
  // Android 15+ draws apps edge-to-edge; keep a fallback for devices reporting
  // no inset. Older Android versions already reserve the system bar area.
  const isAndroidEdgeToEdge = Platform.OS === 'android' && Number(Platform.Version) >= 35;
  const bottomInset = isAndroidEdgeToEdge ? Math.max(insets.bottom, 24) : insets.bottom;

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.accent,
      tabBarInactiveTintColor: colors.secondary,
      tabBarHideOnKeyboard: true,
      tabBarPosition: desktopWeb ? 'left' : 'bottom',
      tabBarVariant: desktopWeb ? 'material' : 'uikit',
      tabBarLabelPosition: desktopWeb ? 'beside-icon' : 'below-icon',
      tabBarActiveBackgroundColor: desktopWeb ? colors.accentSoft : undefined,
      tabBarItemStyle: desktopWeb ? { minHeight: 48, borderRadius: 14, paddingHorizontal: 12 } : undefined,
      tabBarStyle: desktopWeb ? {
        width: 224,
        minWidth: 224,
        paddingTop: 24,
        paddingBottom: 16,
        backgroundColor: colors.surface,
        borderRightColor: colors.border,
        borderTopWidth: 0,
      } : {
        backgroundColor: colors.surface,
        borderTopColor: colors.border,
        height: 64 + bottomInset,
        paddingTop: 8,
        paddingBottom: bottomInset,
      },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <House size={21} color={color} strokeWidth={1.8} /> }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks', tabBarIcon: ({ color }) => <ListChecks size={21} color={color} strokeWidth={1.8} /> }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: ({ color }) => <Target size={21} color={color} strokeWidth={1.8} /> }} />
      <Tabs.Screen name="money" options={{ title: 'Money', tabBarIcon: ({ color }) => <Wallet size={21} color={color} strokeWidth={1.8} /> }} />
    </Tabs>
  );
}
