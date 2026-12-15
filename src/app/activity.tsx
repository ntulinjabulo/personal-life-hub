import { useMemo, useState } from 'react';
import { SearchField } from '@/components/ui/SearchField';
import { useAppTheme } from '@/hooks/use-app-theme';
import { Alert, StyleSheet, View } from 'react-native';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { BackHeader } from '@/components/ui/BackHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { TransactionRow } from '@/components/ui/TransactionRow';
import { useHubData, formatMoney } from '@/hooks/use-hub-data';
import { Wallet } from 'lucide-react-native';
import { HubTransaction } from '@/types/hub';

export default function ActivityScreen() {
  const { colors } = useAppTheme();
  const { data, deleteTransaction } = useHubData();
  const [query, setQuery] = useState('');
  const transactions = useMemo(() => data.transactions.filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase())), [data.transactions, query]);

  function confirmDelete(transaction: HubTransaction) {
    Alert.alert('Delete entry?', `"${transaction.title}" (${formatMoney(transaction.amount)}) will be removed from your records.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTransaction(transaction.id) },
    ]);
  }

  return <AppScreen><BackHeader title="All activity" fallbackHref="/(tabs)/money" /><AppText variant="muted" style={styles.subtitle}>Recorded income and expenses.</AppText><SearchField value={query} onChangeText={setQuery} placeholder="Search transactions" />{transactions.length ? <AppCard style={styles.card}>{transactions.map((item, index) => <View key={item.id}>{index ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}<TransactionRow transaction={item} onDelete={() => confirmDelete(item)} /></View>)}</AppCard> : <EmptyState icon={Wallet} title="No matches" detail={query ? 'Try a different word or category.' : 'Your entries will appear here after you add them.'} />}</AppScreen>;
}

const styles = StyleSheet.create({ subtitle: { marginTop: -14, marginBottom: 17 }, card: { paddingVertical: 2 }, divider: { height: StyleSheet.hairlineWidth } });
