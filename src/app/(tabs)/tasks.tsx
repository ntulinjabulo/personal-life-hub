import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ChevronRight, ListChecks, Plus, ShoppingBasket } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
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
import { useAppTheme } from '@/hooks/use-app-theme';
import { getTaskNote, useHubData } from '@/hooks/use-hub-data';

export default function TasksScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { data, addTask, toggleTask, addList } = useHubData();
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showListForm, setShowListForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [listName, setListName] = useState('');
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const filteredTasks = data.tasks.filter((task) => `${task.title} ${task.note}`.toLowerCase().includes(needle));
  const filteredLists = data.lists.filter((list) => list.name.toLowerCase().includes(needle));
  const pending = filteredTasks.filter((task) => !task.completed);
  const completed = filteredTasks.filter((task) => task.completed);

  function saveTask() {
    if (!taskTitle.trim()) return;
    addTask(taskTitle);
    setTaskTitle('');
    setShowTaskForm(false);
  }

  function saveList() {
    if (!listName.trim()) return;
    const listId = addList(listName);
    setListName('');
    setShowListForm(false);
    router.push(`/lists/${listId}`);
  }

  return (
    <>
      <AppScreen>
        <PageHeader eyebrow="A clear head starts here" title="Tasks" subtitle="Your to-dos, errands, and lists in one place." />
        <SearchField value={query} onChangeText={setQuery} placeholder="Search tasks and lists" />
        <View style={styles.actions}><AppButton label="New task" icon={Plus} onPress={() => setShowTaskForm(true)} style={styles.action} /><AppButton label="New list" icon={ListChecks} variant="outline" onPress={() => setShowListForm(true)} style={styles.action} /></View>

        <SectionHeading title={`Today · ${pending.length}`} />
        <AppCard style={styles.taskCard}>
          {pending.length ? pending.map((task, index) => <View key={task.id}>{index ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}<TaskRow task={task} note={getTaskNote(task, data.lists)} onToggle={() => toggleTask(task.id)} /></View>) : <EmptyState icon={ListChecks} title="You're all caught up" detail="New tasks you add will show up here." />}
        </AppCard>

        {completed.length ? <><SectionHeading title={`Completed · ${completed.length}`} /><AppCard style={styles.taskCard}>{completed.map((task, index) => <View key={task.id}>{index ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}<TaskRow task={task} note={getTaskNote(task, data.lists)} onToggle={() => toggleTask(task.id)} /></View>)}</AppCard></> : null}

        <SectionHeading title="Your lists" actionLabel="Create" onAction={() => setShowListForm(true)} />
        {filteredLists.length ? <AppCard style={styles.listCard}>{filteredLists.map((list, index) => {
          const left = list.items.filter((item) => !item.checked).length;
          const Icon = list.name.toLowerCase().includes('grocer') ? ShoppingBasket : ListChecks;
          return <View key={list.id}>{index ? <View style={[styles.listDivider, { backgroundColor: colors.border }]} /> : null}<Pressable onPress={() => router.push(`/lists/${list.id}`)} accessibilityRole="button" style={styles.listRow}><View style={[styles.listIcon, { backgroundColor: colors.accentSoft }]}><Icon size={18} color={colors.accent} strokeWidth={1.8} /></View><View style={styles.listCopy}><AppText style={styles.listTitle}>{list.name}</AppText><AppText variant="muted">{left} {left === 1 ? 'item' : 'items'} left</AppText></View><ChevronRight size={18} color={colors.secondary} strokeWidth={1.8} /></Pressable></View>;
        })}</AppCard> : <EmptyState icon={ListChecks} title={needle ? 'No matching lists' : 'No lists yet'} detail={needle ? 'Try a different search.' : 'Make a list for groceries, home projects, or anything you want to keep together.'} />}
      </AppScreen>

      <FormModal visible={showTaskForm} title="Add a task" onClose={() => setShowTaskForm(false)} onSubmit={saveTask} submitLabel="Add task" disabled={!taskTitle.trim()}>
        <TextField autoFocus label="Task" value={taskTitle} onChangeText={setTaskTitle} placeholder="What needs doing?" returnKeyType="done" onSubmitEditing={saveTask} />
      </FormModal>
      <FormModal visible={showListForm} title="Create a list" onClose={() => setShowListForm(false)} onSubmit={saveList} submitLabel="Create list" disabled={!listName.trim()}>
        <TextField autoFocus label="List name" value={listName} onChangeText={setListName} placeholder="e.g. Weekend projects" returnKeyType="done" onSubmitEditing={saveList} />
      </FormModal>
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 10, marginBottom: 28 }, action: { flex: 1 }, taskCard: { paddingVertical: 2, marginBottom: 27 }, divider: { height: StyleSheet.hairlineWidth, marginLeft: 34 },
  listCard: { paddingVertical: 3 }, listRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12 }, listIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, listCopy: { flex: 1, gap: 3 }, listTitle: { fontSize: 14, fontWeight: '500' }, listDivider: { height: StyleSheet.hairlineWidth },
});
