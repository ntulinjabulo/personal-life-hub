import { useLocalSearchParams } from 'expo-router';
import { Check, Target, Trash2 } from 'lucide-react-native';
import { Alert, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { BackHeader } from '@/components/ui/BackHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useAppTheme } from '@/hooks/use-app-theme';
import { formatGoalProgress, useHubData } from '@/hooks/use-hub-data';

export default function GoalDetailScreen() {
  const { goalId } = useLocalSearchParams<{ goalId: string }>();
  const { colors } = useAppTheme();
  const { data, completeGoalStep, adjustGoalProgress, deleteGoal } = useHubData();
  const goal = data.goals.find((item) => item.id === goalId);
  const complete = goal ? goal.progress >= goal.target : false;

  function confirmDelete() {
    if (!goal) return;
    Alert.alert('Delete goal?', `"${goal.title}" and its progress will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(goal.id) },
    ]);
  }

  return <AppScreen><BackHeader title={goal?.title ?? 'Goal'} fallbackHref="/(tabs)/goals" />{goal ? <>
    <View style={styles.hero}><View style={[styles.icon, { backgroundColor: colors.accentSoft }]}><Target size={21} color={colors.accent} strokeWidth={1.8} /></View><AppText variant="title" style={styles.title}>{goal.title}</AppText><AppText variant="subtitle" style={styles.description}>{goal.description}</AppText></View>
    <AppCard style={styles.progressCard}><View style={styles.progressTop}><AppText style={styles.progressValue}>{formatGoalProgress(goal.progress, goal.target, goal.unit)}</AppText><AppText variant="muted">{Math.round(Math.min(goal.progress / goal.target, 1) * 100)}%</AppText></View><ProgressBar progress={goal.progress / goal.target} /></AppCard>
    {complete ? <View style={[styles.complete, { backgroundColor: colors.accentSoft }]}><Check size={18} color={colors.accent} /><AppText style={[styles.completeText, { color: colors.accent }]}>You reached this goal. Well done.</AppText></View> : <AppButton label={goal.stepLabel} icon={Check} onPress={() => completeGoalStep(goal.id)} style={styles.stepButton} />}
    {goal.progress > 0 ? <AppButton label="Undo one step" variant="outline" onPress={() => adjustGoalProgress(goal.id, -goal.stepSize)} style={styles.undoButton} /> : null}
    <AppButton label="Delete goal" icon={Trash2} variant="danger" onPress={confirmDelete} style={styles.deleteButton} />
    <AppText variant="muted" style={styles.helper}>Progress is saved on this device. You can keep adding steps until you reach your target.</AppText>
  </> : <EmptyState icon={Target} title="Goal not found" detail="It may have been removed from this device." />}</AppScreen>;
}

const styles = StyleSheet.create({
  hero: { alignItems: 'flex-start', marginTop: 12, marginBottom: 26 }, icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }, title: { fontSize: 25, lineHeight: 31 }, description: { marginTop: 8 }, progressCard: { padding: 17, marginBottom: 15 }, progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }, progressValue: { fontSize: 14, fontWeight: '600' }, stepButton: { marginTop: 3 }, undoButton: { marginTop: 8 }, deleteButton: { marginTop: 16 }, complete: { minHeight: 48, paddingHorizontal: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 9 }, completeText: { fontSize: 13, fontWeight: '500' }, helper: { textAlign: 'center', lineHeight: 18, marginTop: 18 },
});
