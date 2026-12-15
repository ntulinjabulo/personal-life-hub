import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, Check, Circle, MoreHorizontal } from 'lucide-react-native';
import { HubTask } from '@/types/hub';
import { useAppTheme } from '@/hooks/use-app-theme';
import { formatDayLabel, formatTimeLabel } from '@/utils/dates';

type Props = {
  task: HubTask;
  now: number;
  onToggle: () => void;
  note?: string;
  onOpen?: () => void;
  onOptions?: () => void;
};

export function TaskRow({ task, now, onToggle, note = task.note, onOpen, onOptions }: Props) {
  const { colors } = useAppTheme();
  const due = task.dueAt ? new Date(task.dueAt) : null;
  const reminder = task.reminderAt ? new Date(task.reminderAt) : null;
  const overdue = !task.completed && due !== null && due.getTime() < now;
  const meta = [
    due ? `${overdue ? 'Overdue' : 'Due'} · ${formatDayLabel(due)}` : null,
    reminder ? `Reminder ${formatTimeLabel(reminder)}` : null,
    note || null,
  ].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onOpen ?? onToggle}
      accessibilityRole="button"
      accessibilityLabel={onOpen ? `Edit ${task.title}` : task.title}
      style={({ pressed }) => [styles.row, pressed && onOpen ? { opacity: 0.72 } : null]}>
      <Pressable
        onPress={onToggle}
        hitSlop={10}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={task.title}
        style={styles.checkTarget}>
        <View style={[styles.checkbox, { backgroundColor: task.completed ? colors.accent : 'transparent', borderColor: task.completed ? colors.accent : colors.border }]}>
          {task.completed ? <Check size={14} color={colors.onAccent} strokeWidth={2.4} /> : <Circle size={19} color={colors.secondary} strokeWidth={1.5} />}
        </View>
      </Pressable>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: task.completed ? colors.secondary : colors.text, textDecorationLine: task.completed ? 'line-through' : 'none' }]}>{task.title}</Text>
        {meta ? (
          <View style={styles.metaRow}>
            {reminder && !task.completed ? <Bell size={11} color={overdue ? colors.danger : colors.secondary} strokeWidth={1.9} /> : null}
            <Text style={[styles.note, { color: overdue ? colors.danger : colors.secondary }]}>{meta}</Text>
          </View>
        ) : null}
      </View>
      {onOptions ? (
        <Pressable onPress={onOptions} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Options for ${task.title}`} style={styles.options}>
          <MoreHorizontal size={18} color={colors.secondary} strokeWidth={1.8} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6 },
  checkTarget: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  checkbox: { width: 22, height: 22, borderWidth: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  note: { fontSize: 12, flexShrink: 1 },
  options: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
});
