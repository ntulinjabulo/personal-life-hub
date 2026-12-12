import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Plus, Target } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { GoalCard } from '@/components/ui/GoalCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { TextField } from '@/components/ui/TextField';
import { useAppTheme } from '@/hooks/use-app-theme';
import { formatGoalProgress, useHubData } from '@/hooks/use-hub-data';

export default function GoalsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { data, addGoal } = useHubData();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('steps');
  const featured = data.goals.find((goal) => goal.progress < goal.target);

  function saveGoal() {
    const parsedTarget = Number(target.replace(',', '.'));
    if (!title.trim() || !Number.isFinite(parsedTarget) || parsedTarget <= 0) return;
    addGoal({ title, target: parsedTarget, unit });
    setTitle(''); setTarget(''); setUnit('steps'); setShowForm(false);
  }

  return (
    <>
      <AppScreen>
        <PageHeader eyebrow="Make room for what matters" title="Goals" subtitle="Big plans, broken into small steps." />
        {featured ? <View style={[styles.feature, { backgroundColor: colors.accent }]}>
          <View style={styles.featureTop}><Target size={19} color={colors.onAccent} strokeWidth={1.8} /><Text style={[styles.featureLabel, { color: colors.onAccent }]}>IN PROGRESS</Text></View>
          <AppText style={[styles.featureTitle, { color: colors.onAccent }]}>{featured.title}</AppText>
          <Text style={[styles.featureDetail, { color: colors.onAccent }]}>{formatGoalProgress(featured.progress, featured.target, featured.unit)}</Text>
          <ProgressBar progress={featured.progress / featured.target} trackColor="rgba(255,255,255,0.24)" fillColor={colors.onAccent} />
          <Text style={[styles.featureFoot, { color: colors.onAccent }]}>{Math.round((featured.progress / featured.target) * 100)}% complete · tap to continue</Text>
          <AppButton label="View goal" variant="onAccent" onPress={() => router.push(`/goals/${featured.id}`)} style={styles.featureButton} />
        </View> : null}
        <View style={styles.section}><SectionHeading title="Your goals" actionLabel="Add" onAction={() => setShowForm(true)} /></View>
        {data.goals.length ? data.goals.map((goal) => <GoalCard key={goal.id} goal={goal} onPress={() => router.push(`/goals/${goal.id}`)} />) : <EmptyState icon={Target} title="Start with one goal" detail="Add something you want to work toward and keep track of your progress." />}
        <AppButton label="Add a goal" icon={Plus} variant="outline" onPress={() => setShowForm(true)} style={styles.addButton} />
      </AppScreen>

      <FormModal visible={showForm} title="Create a goal" onClose={() => setShowForm(false)} onSubmit={saveGoal} submitLabel="Save goal" disabled={!title.trim() || !Number(target.replace(',', '.'))}>
        <TextField autoFocus label="Goal" value={title} onChangeText={setTitle} placeholder="What would you like to do?" />
        <View style={styles.formRow}><View style={styles.formCell}><TextField label="Target" value={target} onChangeText={setTarget} placeholder="12" keyboardType="decimal-pad" /></View><View style={styles.formCell}><TextField label="Measured in" value={unit} onChangeText={setUnit} placeholder="books, weeks, R" /></View></View>
        <AppText variant="muted">You can update progress from the goal screen.</AppText>
      </FormModal>
    </>
  );
}

const styles = StyleSheet.create({
  feature: { borderRadius: 20, padding: 20, marginBottom: 28 }, featureTop: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 18 }, featureLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 }, featureTitle: { fontSize: 18, fontWeight: '600', marginBottom: 6 }, featureDetail: { fontSize: 12, opacity: 0.84, marginBottom: 15 }, featureFoot: { fontSize: 11, opacity: 0.8, marginTop: 8 }, featureButton: { alignSelf: 'flex-start', marginTop: 15, backgroundColor: 'rgba(255,255,255,0.14)' },
  section: { marginTop: 2 }, addButton: { marginTop: 6 }, formRow: { flexDirection: 'row', gap: 10 }, formCell: { flex: 1 },
});
