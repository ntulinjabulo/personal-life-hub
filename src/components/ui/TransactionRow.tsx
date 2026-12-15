import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, Trash2 } from 'lucide-react-native';
import { HubTransaction } from '@/types/hub';
import { formatMoney } from '@/hooks/use-hub-data';
import { useAppTheme } from '@/hooks/use-app-theme';

export function TransactionRow({ transaction, onDelete }: { transaction: HubTransaction; onDelete?: () => void }) {
  const { colors } = useAppTheme();
  const incoming = transaction.type === 'income';
  const date = new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short' }).format(new Date(transaction.date));
  return (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: colors.surfaceMuted }]}>{incoming ? <ArrowDownLeft size={17} color={colors.secondary} strokeWidth={1.8} /> : <ArrowUpRight size={17} color={colors.secondary} strokeWidth={1.8} />}</View>
      <View style={styles.copy}><Text style={[styles.title, { color: colors.text }]}>{transaction.title}</Text><Text style={[styles.detail, { color: colors.secondary }]}>{transaction.category} · {date}</Text></View>
      <Text style={[styles.amount, { color: colors.text }]}>{incoming ? '+ ' : '− '}{formatMoney(transaction.amount)}</Text>
      {onDelete ? (
        <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Delete ${transaction.title}`} style={styles.delete}>
          <Trash2 size={15} color={colors.secondary} strokeWidth={1.8} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 11 }, icon: { width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1 }, title: { fontSize: 13, fontWeight: '500', marginBottom: 4 }, detail: { fontSize: 11 }, amount: { fontSize: 12, fontWeight: '600' }, delete: { width: 30, height: 36, alignItems: 'center', justifyContent: 'center' } });
