import { getStoredValue, setStoredValue } from '@/services/storage';
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Platform, useColorScheme } from 'react-native';

const STORAGE_KEY = 'life-hub:theme-mode';

const palettes = {
  light: {
    background: '#F6F7F4', surface: '#FFFFFF', surfaceMuted: '#EEF0EC', text: '#20251F', secondary: '#747B72',
    border: '#E5E8E2', accent: '#506A55', accentSoft: '#E8EEE8', onAccent: '#FFFFFF', warning: '#8A6842', danger: '#B54747',
  },
  dark: {
    background: '#151815', surface: '#202420', surfaceMuted: '#292F2A', text: '#F0F2ED', secondary: '#A0A89E',
    border: '#343B35', accent: '#A8C1AA', accentSoft: '#2B382D', onAccent: '#172019', warning: '#D2B28A', danger: '#EF9B9B',
  },
} as const;

export type ThemeMode = 'system' | 'light' | 'dark';
export type AppColors = (typeof palettes)[keyof typeof palettes];

type ThemeContextValue = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  colors: AppColors;
  isDark: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => Platform.OS !== 'web';

export function AppThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const [loaded, setLoaded] = useState(false);
  const mounted = useSyncExternalStore(subscribeToHydration, getClientHydrationSnapshot, getServerHydrationSnapshot);

  useEffect(() => {
    let active = true;
    getStoredValue(STORAGE_KEY)
      .then((value) => {
        if (active && (value === 'system' || value === 'light' || value === 'dark')) setMode(value);
      })
      .catch(() => {})
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loaded) setStoredValue(STORAGE_KEY, mode).catch(() => {});
  }, [loaded, mode]);

  const resolvedScheme = mode === 'system' ? (Platform.OS === 'web' && !mounted ? 'light' : systemScheme) : mode;
  const isDark = resolvedScheme === 'dark';
  const value = useMemo(() => ({ mode, setMode, colors: palettes[isDark ? 'dark' : 'light'], isDark }), [mode, isDark]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useAppTheme must be used inside AppThemeProvider');
  return context;
}
