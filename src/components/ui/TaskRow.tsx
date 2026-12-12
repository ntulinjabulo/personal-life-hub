import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Circle } from 'lucide-react-native';
import { HubTask } from '@/types/hub';
import { useAppTheme } from '@/hooks/use-app-theme';

export function TaskRow({ task, onToggle, note = task.note }: { task: HubTask; onToggle: () => void; note?: string }) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onToggle} accessibilityRole="checkbox" accessibilityState={{ checked: task.completed }} accessibilityLabel={task.title} style={styles.row}>
      <View style={[styles.checkbox, { backgroundColor: task.completed ? colors.accent : 'transparent', borderColor: task.completed ? colors.accent : colors.border }]}>
        {task.completed ? <Check size={14} color={colors.onAccent} strokeWidth={2.4} /> : <Circle size={19} color={colors.secondary} strokeWidth={1.5} />}
      </View>
      <View style={styles.copy}><Text style={[styles.title, { color: task.completed ? colors.secondary : colors.text, textDecorationLine: task.completed ? 'line-through' : 'none' }]}>{task.title}</Text>{note ? <Text style={[styles.note, { color: colors.secondary }]}>{note}</Text> : null}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({ row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 12 }, checkbox: { width: 22, height: 22, borderWidth: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1 }, title: { fontSize: 14, fontWeight: '500', marginBottom: 4 }, note: { fontSize: 12 } });
