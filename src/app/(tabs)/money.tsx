import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Wallet } from 'lucide-react-native';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { IconButton } from '@/components/ui/IconButton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { TextField } from '@/components/ui/TextField';
import { TransactionRow } from '@/components/ui/TransactionRow';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useNow } from '@/hooks/use-now';
import { formatMoney, useHubData } from '@/hooks/use-hub-data';
import { HubTransaction } from '@/types/hub';
import { parseAmount } from '@/utils/dates';

type TransactionType = HubTransaction['type'];

const expenseCategories = ['General', 'Groceries', 'Transport', 'Rent', 'Utilities', 'Dining', 'Health', 'Fun', 'Other'];
const incomeCategories = ['Income', 'Salary', 'Freelance', 'Refund', 'Gift', 'Other'];

export default function MoneyScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { data, addTransaction, deleteTransaction } = useHubData();
  const [entryType, setEntryType] = useState<TransactionType>('expense');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [amount, setAmount] = useState('');
  const [monthOffset, setMonthOffset] = useState(0);
  const now = useNow();
  const parsedAmount = parseAmount(amount);

  const monthDate = useMemo(() => {
    const today = new Date(now);
    return new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  }, [now, monthOffset]);

  const monthLabel = new Intl.DateTimeFormat('en-ZA', { month: 'long', year: 'numeric' }).format(monthDate);
  const monthTransactions = useMemo(
    () => data.transactions.filter((item) => {
      const date = new Date(item.date);
      return date.getMonth() === monthDate.getMonth() && date.getFullYear() === monthDate.getFullYear();
    }),
    [data.transactions, monthDate],
  );
  const income = monthTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const spent = monthTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const monthName = new Intl.DateTimeFormat('en-ZA', { month: 'long' }).format(monthDate);

  function openForm(type: TransactionType) {
    setEntryType(type); setTitle(''); setCategory(type === 'income' ? 'Income' : 'General'); setAmount(''); setShowForm(true);
  }

  function saveTransaction() {
    if (!title.trim() || parsedAmount <= 0) return;
    addTransaction({ title: title.trim(), category: category.trim() || 'General', amount: parsedAmount, type: entryType });
    setShowForm(false);
  }

  function confirmDelete(transaction: HubTransaction) {
    Alert.alert('Delete entry?', `"${transaction.title}" (${formatMoney(transaction.amount)}) will be removed from your records.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTransaction(transaction.id) },
    ]);
  }

  return (
    <>
      <AppScreen>
        <PageHeader eyebrow="A clearer view of your money" title="Money" subtitle="Manual entries only · stored on this device." />
        <View style={styles.monthRow}>
          <IconButton icon={ChevronLeft} label="Previous month" onPress={() => setMonthOffset((value) => value - 1)} />
          <AppText style={styles.monthLabel}>{monthLabel}</AppText>
          <IconButton icon={ChevronRight} label="Next month" onPress={() => setMonthOffset((value) => Math.min(0, value + 1))} disabled={monthOffset >= 0} />
        </View>
        <AppCard style={styles.balanceCard}>
          <View style={styles.cardTop}><View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}><Wallet size={18} color={colors.accent} strokeWidth={1.8} /></View><AppText variant="eyebrow" style={styles.period}>NET</AppText></View>
          <AppText style={styles.balance}>{formatMoney(income - spent)}</AppText>
          <AppText variant="muted">Net recorded in {monthName}</AppText>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summary}><Summary label="Income" value={formatMoney(income)} /><Summary label="Spent" value={formatMoney(spent)} /></View>
        </AppCard>

        <View style={styles.actions}><AppButton label="Add expense" icon={ArrowUpRight} onPress={() => openForm('expense')} style={styles.action} /><AppButton label="Add income" icon={ArrowDownLeft} variant="outline" onPress={() => openForm('income')} style={styles.action} /></View>
        <SectionHeading title="Recent activity" actionLabel="View all" onAction={() => router.push('/activity')} />
        {monthTransactions.length ? <AppCard style={styles.transactions}>{monthTransactions.slice(0, 4).map((transaction, index) => <View key={transaction.id}>{index ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}<TransactionRow transaction={transaction} onDelete={() => confirmDelete(transaction)} /></View>)}</AppCard> : <EmptyState icon={Wallet} title="No activity yet" detail={`Nothing recorded in ${monthName}. Add an income or expense to start your overview.`} />}
        <AppText variant="muted" style={styles.privacy}>Entries are stored on this device for now. No bank account is connected.</AppText>
      </AppScreen>

      <FormModal visible={showForm} title={entryType === 'income' ? 'Add income' : 'Add expense'} onClose={() => setShowForm(false)} onSubmit={saveTransaction} submitLabel="Save entry" disabled={!title.trim() || parsedAmount <= 0}>
        <TextField autoFocus label="Name" value={title} onChangeText={setTitle} placeholder={entryType === 'income' ? 'e.g. Salary' : 'e.g. Groceries'} />
        <TextField label="Amount (R)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" />
        <Text style={[styles.categoryLabel, { color: colors.text }]}>Category</Text>
        <View style={styles.categoryChips}>
          {(entryType === 'income' ? incomeCategories : expenseCategories).map((option) => (
            <Chip key={option} label={option} selected={category === option} onPress={() => setCategory(option)} />
          ))}
        </View>
      </FormModal>
    </>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return <View style={styles.summaryCell}><AppText variant="muted" style={styles.summaryLabel}>{label}</AppText><AppText style={styles.summaryValue}>{value}</AppText></View>;
}

const styles = StyleSheet.create({
  balanceCard: { padding: 18, marginBottom: 12 }, cardTop: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 17 }, iconWrap: { width: 33, height: 33, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, period: { fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 0 }, balance: { fontSize: 28, fontWeight: '600', letterSpacing: -0.7, marginBottom: 5 }, divider: { height: StyleSheet.hairlineWidth }, summary: { flexDirection: 'row', gap: 50, paddingTop: 14 }, summaryCell: { gap: 4 }, summaryLabel: { fontSize: 11 }, summaryValue: { fontSize: 14, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 29 }, action: { flex: 1 }, transactions: { paddingVertical: 2 }, privacy: { textAlign: 'center', marginTop: 20, lineHeight: 18 },
  categoryLabel: { fontSize: 12, fontWeight: '600', marginBottom: 9 }, categoryChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }, monthLabel: { fontSize: 13, fontWeight: '600' },
});
