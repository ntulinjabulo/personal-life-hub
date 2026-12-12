import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

export function ProgressBar({ progress, trackColor, fillColor }: { progress: number; trackColor?: string; fillColor?: string }) {
  const { colors } = useAppTheme();
  const clampedProgress = Math.max(0, Math.min(1, progress));
  return <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress * 100) }} style={[styles.track, { backgroundColor: trackColor ?? colors.surfaceMuted }]}><View style={[styles.fill, { backgroundColor: fillColor ?? colors.accent, width: `${clampedProgress * 100}%` }]} /></View>;
}

const styles = StyleSheet.create({ track: { height: 5, borderRadius: 5, overflow: 'hidden' }, fill: { height: 5, borderRadius: 5 } });
