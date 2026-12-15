import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { FormModal } from '@/components/ui/FormModal';
import { TextField } from '@/components/ui/TextField';
import { AppText } from '@/components/ui/AppText';
import { ensureNotificationPermission } from '@/services/notifications';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useNow } from '@/hooks/use-now';
import { addDays, dateOnDay, endOfDay, formatDateTimeLabel, formatDayLabel, formatTimeLabel, isSameDay, nextReminderSlot, REMINDER_HOURS, startOfDay } from '@/utils/dates';
import { HubTask } from '@/types/hub';
import { TaskInput } from '@/hooks/use-hub-data';

type Props = {
  visible: boolean;
  task?: HubTask | null;
  onClose: () => void;
  onSave: (input: TaskInput) => Promise<void>;
};

export function TaskFormModal({ visible, task, onClose, onSave }: Props) {
  if (!visible) return null;
  return <TaskForm key={task?.id ?? 'new-task'} task={task} onClose={onClose} onSave={onSave} />;
}

function TaskForm({ task, onClose, onSave }: Omit<Props, 'visible'>) {
  const { colors } = useAppTheme();
  const now = useNow(30_000);
  const [title, setTitle] = useState(task?.title ?? '');
  const [dueDate, setDueDate] = useState<Date | null>(task?.dueAt ? new Date(task.dueAt) : null);
  const [reminder, setReminder] = useState<Date | null>(task?.reminderAt ? new Date(task.reminderAt) : null);
  const [saving, setSaving] = useState(false);

  const days = useMemo(() => {
    const today = startOfDay(new Date(now));
    const options = Array.from({ length: 7 }, (_, index) => addDays(today, index));
    if (dueDate && !options.some((day) => isSameDay(day, dueDate))) options.unshift(startOfDay(dueDate));
    return options;
  }, [dueDate, now]);

  const reminderSlots = useMemo(() => {
    const day = dueDate ?? startOfDay(new Date(now));
    return REMINDER_HOURS.map((hour) => {
      const date = dateOnDay(day, hour);
      return { hour, date, disabled: date.getTime() <= now };
    });
  }, [dueDate, now]);

  function chooseDay(day: Date) {
    setDueDate(endOfDay(day));
    if (!reminder) return;
    const preferred = dateOnDay(day, reminder.getHours(), reminder.getMinutes());
    setReminder(preferred.getTime() > now ? preferred : nextReminderSlot(day));
  }

  function chooseReminder(date: Date | null) {
    setReminder(date);
  }

  async function submit() {
    const trimmed = title.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    try {
      let reminderAt = reminder && reminder.getTime() > now ? reminder.toISOString() : undefined;
      if (reminderAt) {
        const allowed = await ensureNotificationPermission();
        if (!allowed) {
          Alert.alert('Reminders are off', 'Notifications are disabled for Life Hub, so this task will be saved without a reminder. You can turn them on from Profile later.');
          reminderAt = undefined;
        }
      }
      await onSave({ title: trimmed, dueAt: dueDate?.toISOString(), reminderAt });
    } finally {
      setSaving(false);
    }
  }

  const editing = Boolean(task);

  return (
    <FormModal
      visible
      title={editing ? 'Edit task' : 'Add a task'}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={editing ? 'Save changes' : 'Add task'}
      disabled={!title.trim()}
      submitting={saving}>
      <TextField autoFocus label="Task" value={title} onChangeText={setTitle} placeholder="What needs doing?" returnKeyType="done" onSubmitEditing={submit} />

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.text }]}>Due date</Text>
        <View style={styles.chips}>
          <Chip label="None" selected={!dueDate} onPress={() => { setDueDate(null); setReminder(null); }} />
          {days.map((day) => (
            <Chip key={day.toISOString()} label={formatDayLabel(day)} selected={Boolean(dueDate && isSameDay(dueDate, day))} onPress={() => chooseDay(day)} />
          ))}
        </View>
      </View>

      {dueDate ? (
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>Remind me</Text>
          <View style={styles.chips}>
            <Chip label="Off" selected={!reminder} onPress={() => chooseReminder(null)} />
            {reminderSlots.map((slot) => (
              <Chip
                key={slot.hour}
                label={formatTimeLabel(slot.date)}
                selected={Boolean(reminder && reminder.getTime() === slot.date.getTime())}
                disabled={slot.disabled}
                onPress={() => chooseReminder(slot.date)}
              />
            ))}
          </View>
          <AppText variant="muted" style={styles.help}>
            {reminder ? `You'll get a notification on ${formatDateTimeLabel(reminder)}.` : 'Pick a time to get an alert on this device.'}
          </AppText>
        </View>
      ) : null}
    </FormModal>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 15 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 9 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  help: { marginTop: 9, lineHeight: 17 },
});
