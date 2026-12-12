import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatGoalProgress } from '@/hooks/use-hub-data';
import { useAppTheme } from '@/hooks/use-app-theme';
import { HubGoal } from '@/types/hub';

export function GoalCard({ goal, onPress }: { goal: HubGoal; onPress: () => void }) {
  const { colors } = useAppTheme();
  const progress = goal.target > 0 ? goal.progress / goal.target : 0;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.78 : 1 }]}>
      <View style={styles.top}><AppText style={styles.title}>{goal.title}</AppText><ChevronRight size={17} color={colors.secondary} strokeWidth={1.8} /></View>
      <AppText variant="muted" style={styles.progressText}>{formatGoalProgress(goal.progress, goal.target, goal.unit)}</AppText>
      <ProgressBar progress={progress} />
      <AppText variant="muted" style={styles.percent}>{Math.round(Math.min(progress, 1) * 100)}% complete</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({ card: { borderWidth: 1, borderRadius: 17, padding: 15, marginBottom: 10 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, title: { flex: 1, fontSize: 14, fontWeight: '600' }, progressText: { marginTop: 7, marginBottom: 12 }, percent: { marginTop: 8, fontSize: 11 } });
