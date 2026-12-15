import { useRouter } from 'expo-router';
import { CalendarDays, Check, ListChecks, Plus, Target, UserRound, Wallet } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { TaskRow } from '@/components/ui/TaskRow';
import { useAppTheme } from '@/hooks/use-app-theme';
import { compareTasks, getTaskNote, useHubData } from '@/hooks/use-hub-data';
import { useNow } from '@/hooks/use-now';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { data, toggleTask } = useHubData();
  const now = useNow();
  const pendingAll = data.tasks.filter((task) => !task.completed);
  const overdue = pendingAll.filter((task) => task.dueAt && new Date(task.dueAt).getTime() < now);
  const pendingTasks = [...pendingAll].sort(compareTasks).slice(0, 3);
  const completedCount = data.tasks.filter((task) => task.completed).length;
  const progress = data.tasks.length ? completedCount / data.tasks.length : 1;
  const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(now));
  const greeting = data.displayName ? `Good to see you, ${data.displayName}.` : 'A little more in order.';

  return (
    <AppScreen>
      <View style={styles.header}>
        <View style={styles.headingCopy}><AppText variant="eyebrow">{dateLabel}</AppText><AppText style={styles.greeting}>{greeting}</AppText></View>
        <IconButton icon={UserRound} label="Open profile" onPress={() => router.push('/profile')} />
      </View>

      <View style={[styles.focusCard, { backgroundColor: colors.accent }]}>
        <View style={styles.focusTop}><View style={styles.focusIcon}><CalendarDays size={18} color={colors.onAccent} strokeWidth={1.8} /></View><Text style={[styles.focusLabel, { color: colors.onAccent }]}>YOUR DAY</Text></View>
        <Text style={[styles.focusTitle, { color: colors.onAccent }]}>{pendingAll.length === 0 ? 'You’re all caught up' : overdue.length ? `${overdue.length} overdue · ${pendingAll.length} open` : `${pendingAll.length} things on your list`}</Text>
        <Text style={[styles.focusSub, { color: colors.onAccent }]}>{pendingAll.length === 0 ? 'Make space for whatever comes next.' : overdue.length ? 'Clear the overdue items first to feel lighter.' : 'One step at a time. You’ve got this.'}</Text>
        <ProgressBar progress={progress} trackColor="rgba(255,255,255,0.25)" fillColor={colors.onAccent} />
      </View>

      <SectionHeading title="Coming up" actionLabel="See all" onAction={() => router.push('/(tabs)/tasks')} />
      <AppCard style={styles.taskCard}>
        {pendingTasks.length ? pendingTasks.map((task, index) => <View key={task.id}>{index > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}<TaskRow task={task} now={now} note={getTaskNote(task, data.lists)} onToggle={() => toggleTask(task.id)} /></View>) : (
          <View style={styles.emptyTasks}><View style={[styles.doneIcon, { backgroundColor: colors.accentSoft }]}><Check size={16} color={colors.accent} /></View><AppText variant="muted">Nothing waiting on you right now.</AppText></View>
        )}
        <Pressable onPress={() => router.push('/(tabs)/tasks')} accessibilityRole="button" style={styles.addTask}><Plus size={17} color={colors.accent} strokeWidth={2} /><AppText style={[styles.addTaskText, { color: colors.accent }]}>Add a task</AppText></Pressable>
      </AppCard>

      <SectionHeading title="Your spaces" />
      <View style={styles.spaceGrid}>
        <SpaceCard title="Money" subtitle="Your budget and spending" icon={Wallet} onPress={() => router.push('/(tabs)/money')} />
        <SpaceCard title="Goals" subtitle="Make progress at your pace" icon={Target} onPress={() => router.push('/(tabs)/goals')} />
        <SpaceCard title="Lists" subtitle={`${data.lists.length} personal ${data.lists.length === 1 ? 'list' : 'lists'}`} icon={ListChecks} onPress={() => router.push('/(tabs)/tasks')} />
      </View>
    </AppScreen>
  );
}

function SpaceCard({ title, subtitle, icon: Icon, onPress }: { title: string; subtitle: string; icon: typeof Wallet; onPress: () => void }) {
  const { colors } = useAppTheme();
  return <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.spaceCard, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.76 : 1 }]}><View style={[styles.spaceIcon, { backgroundColor: colors.accentSoft }]}><Icon size={18} color={colors.accent} strokeWidth={1.8} /></View><AppText style={styles.spaceTitle}>{title}</AppText><AppText variant="muted" style={styles.spaceSubtitle}>{subtitle}</AppText></Pressable>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  headingCopy: { flex: 1 }, greeting: { fontSize: 23, fontWeight: '600', letterSpacing: -0.6 },
  focusCard: { borderRadius: 22, padding: 21, marginBottom: 28 }, focusTop: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 19 },
  focusIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }, focusLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, opacity: 0.9 },
  focusTitle: { fontSize: 22, fontWeight: '600', letterSpacing: -0.4, marginBottom: 5 }, focusSub: { fontSize: 13, opacity: 0.82, marginBottom: 20 },
  taskCard: { paddingTop: 2, paddingBottom: 2, marginBottom: 27 }, divider: { height: StyleSheet.hairlineWidth, marginLeft: 34 },
  addTask: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 9 }, addTaskText: { fontSize: 13, fontWeight: '500' },
  emptyTasks: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10 }, doneIcon: { width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  spaceGrid: { gap: 10 }, spaceCard: { minHeight: 68, borderRadius: 17, borderWidth: 1, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 }, spaceIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, spaceTitle: { width: 55, fontSize: 14, fontWeight: '600' }, spaceSubtitle: { flex: 1, fontSize: 12 },
});
