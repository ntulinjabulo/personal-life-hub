import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { ChevronRight, ListChecks, Plus, ShoppingBasket } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchField } from '@/components/ui/SearchField';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { TaskRow } from '@/components/ui/TaskRow';
import { TextField } from '@/components/ui/TextField';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { useAppTheme } from '@/hooks/use-app-theme';
import { compareTasks, getTaskNote, TaskInput, useHubData } from '@/hooks/use-hub-data';
import { HubTask } from '@/types/hub';
import { endOfDay } from '@/utils/dates';
import { useNow } from '@/hooks/use-now';

export default function TasksScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { data, addTask, updateTask, toggleTask, deleteTask, addList, deleteList } = useHubData();
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<HubTask | null>(null);
  const [showListForm, setShowListForm] = useState(false);
  const [listName, setListName] = useState('');
  const [query, setQuery] = useState('');
  const now = useNow();
  const needle = query.trim().toLowerCase();

  const filteredTasks = useMemo(
    () => data.tasks.filter((task) => `${task.title} ${task.note}`.toLowerCase().includes(needle)),
    [data.tasks, needle],
  );
  const filteredLists = useMemo(
    () => data.lists.filter((list) => list.name.toLowerCase().includes(needle)),
    [data.lists, needle],
  );

  const { overdue, today, upcoming, undated, completed } = useMemo(() => {
    const pending = filteredTasks.filter((task) => !task.completed).sort(compareTasks);
    const tomorrowStart = endOfDay(new Date(now)).getTime();
    return {
      overdue: pending.filter((task) => task.dueAt && new Date(task.dueAt).getTime() < now),
      today: pending.filter((task) => task.dueAt && new Date(task.dueAt).getTime() >= now && new Date(task.dueAt).getTime() <= tomorrowStart),
      upcoming: pending.filter((task) => task.dueAt && new Date(task.dueAt).getTime() > tomorrowStart),
      undated: pending.filter((task) => !task.dueAt),
      completed: filteredTasks
        .filter((task) => task.completed)
        .sort((left, right) => (right.completedAt ?? right.createdAt).localeCompare(left.completedAt ?? left.createdAt)),
    };
  }, [filteredTasks, now]);

  function openNewTask() {
    setEditingTask(null);
    setShowTaskForm(true);
  }

  function closeTaskForm() {
    setShowTaskForm(false);
    setEditingTask(null);
  }

  async function saveTask(input: TaskInput) {
    if (editingTask) await updateTask(editingTask.id, input);
    else await addTask(input);
    closeTaskForm();
  }

  function openTaskOptions(task: HubTask) {
    Alert.alert(task.title, 'What would you like to do?', [
      { text: 'Edit task', onPress: () => { setEditingTask(task); setShowTaskForm(true); } },
      { text: 'Delete', style: 'destructive', onPress: () => confirmDeleteTask(task) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function confirmDeleteTask(task: HubTask) {
    Alert.alert('Delete task?', `"${task.title}" will be removed. Any reminder for it will be cancelled.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void deleteTask(task.id); } },
    ]);
  }

  function saveList() {
    if (!listName.trim()) return;
    const listId = addList(listName);
    setListName('');
    setShowListForm(false);
    router.push(`/lists/${listId}`);
  }

  function confirmDeleteList(listId: string, name: string) {
    Alert.alert('Delete list?', `"${name}" and its items will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteList(listId) },
    ]);
  }

  function renderGroup(title: string, tasks: HubTask[]) {
    if (!tasks.length) return null;
    return (
      <>
        <SectionHeading title={`${title} · ${tasks.length}`} />
        <AppCard style={styles.taskCard}>
          {tasks.map((task, index) => (
            <View key={task.id}>
              {index ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
              <TaskRow
                task={task}
                now={now}
                note={getTaskNote(task, data.lists)}
                onToggle={() => { void toggleTask(task.id); }}
                onOpen={() => { setEditingTask(task); setShowTaskForm(true); }}
                onOptions={() => openTaskOptions(task)}
              />
            </View>
          ))}
        </AppCard>
      </>
    );
  }

  return (
    <>
      <AppScreen>
        <PageHeader eyebrow="A clear head starts here" title="Tasks" subtitle="Capture what needs doing, set a reminder, and move on." />
        <SearchField value={query} onChangeText={setQuery} placeholder="Search tasks and lists" />
        <View style={styles.actions}>
          <AppButton label="New task" icon={Plus} onPress={openNewTask} style={styles.action} />
          <AppButton label="New list" icon={ListChecks} variant="outline" onPress={() => setShowListForm(true)} style={styles.action} />
        </View>

        {renderGroup('Overdue', overdue)}
        {renderGroup('Today', today)}
        {renderGroup('Upcoming', upcoming)}
        {renderGroup('No date', undated)}
        {renderGroup('Completed', completed)}

        {!overdue.length && !today.length && !upcoming.length && !undated.length && !completed.length ? (
          <AppCard style={styles.emptyCard}>
            <EmptyState
              icon={ListChecks}
              title={needle ? 'No matching tasks' : 'No tasks yet'}
              detail={needle ? 'Try a different search.' : 'Add your first task and choose a day and time to be reminded.'}
            />
          </AppCard>
        ) : null}

        <SectionHeading title="Your lists" actionLabel="Create" onAction={() => setShowListForm(true)} />
        {filteredLists.length ? (
          <AppCard style={styles.listCard}>
            {filteredLists.map((list, index) => {
              const left = list.items.filter((item) => !item.checked).length;
              const Icon = list.name.toLowerCase().includes('grocer') ? ShoppingBasket : ListChecks;
              return (
                <View key={list.id}>
                  {index ? <View style={[styles.listDivider, { backgroundColor: colors.border }]} /> : null}
                  <Pressable
                    onPress={() => router.push(`/lists/${list.id}`)}
                    onLongPress={() => confirmDeleteList(list.id, list.name)}
                    accessibilityRole="button"
                    accessibilityHint="Long press to delete this list"
                    style={styles.listRow}>
                    <View style={[styles.listIcon, { backgroundColor: colors.accentSoft }]}><Icon size={18} color={colors.accent} strokeWidth={1.8} /></View>
                    <View style={styles.listCopy}><AppText style={styles.listTitle}>{list.name}</AppText><AppText variant="muted">{left} {left === 1 ? 'item' : 'items'} left</AppText></View>
                    <ChevronRight size={18} color={colors.secondary} strokeWidth={1.8} />
                  </Pressable>
                </View>
              );
            })}
          </AppCard>
        ) : <EmptyState icon={ListChecks} title={needle ? 'No matching lists' : 'No lists yet'} detail={needle ? 'Try a different search.' : 'Make a list for groceries, home projects, or anything you want to keep together.'} />}
      </AppScreen>

      <TaskFormModal visible={showTaskForm} task={editingTask} onClose={closeTaskForm} onSave={saveTask} />
      <FormModal visible={showListForm} title="Create a list" onClose={() => setShowListForm(false)} onSubmit={saveList} submitLabel="Create list" disabled={!listName.trim()}>
        <TextField autoFocus label="List name" value={listName} onChangeText={setListName} placeholder="e.g. Weekend projects" returnKeyType="done" onSubmitEditing={saveList} />
      </FormModal>
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 10, marginBottom: 28 }, action: { flex: 1 },
  taskCard: { paddingVertical: 2, marginBottom: 27 }, divider: { height: StyleSheet.hairlineWidth, marginLeft: 34 },
  emptyCard: { paddingVertical: 2, marginBottom: 27 },
  listCard: { paddingVertical: 3 }, listRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12 }, listIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, listCopy: { flex: 1, gap: 3 }, listTitle: { fontSize: 14, fontWeight: '500' }, listDivider: { height: StyleSheet.hairlineWidth },
});
