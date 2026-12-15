import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Check, Circle, Plus, ShoppingBasket } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, View } from 'react-native';import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { BackHeader } from '@/components/ui/BackHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { TextField } from '@/components/ui/TextField';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useHubData } from '@/hooks/use-hub-data';

export default function ListDetailScreen() {
  const { listId } = useLocalSearchParams<{ listId: string }>();
  const { colors } = useAppTheme();
  const { data, addListItem, toggleListItem, deleteListItem } = useHubData();
  const [showForm, setShowForm] = useState(false);
  const [itemTitle, setItemTitle] = useState('');
  const list = data.lists.find((item) => item.id === listId);
  const remaining = list?.items.filter((item) => !item.checked).length ?? 0;

  function saveItem() {
    if (!itemTitle.trim() || !list) return;
    addListItem(list.id, itemTitle);
    setItemTitle(''); setShowForm(false);
  }

  function confirmDeleteItem(itemId: string, title: string) {
    if (!list) return;
    Alert.alert('Remove item?', `"${title}" will be removed from this list.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteListItem(list.id, itemId) },
    ]);
  }

  return (
    <>
      <AppScreen>
        <BackHeader title={list?.name ?? 'List'} fallbackHref="/(tabs)/tasks" />
        {list ? <>
          <View style={styles.heading}><View style={[styles.icon, { backgroundColor: colors.accentSoft }]}><ShoppingBasket size={20} color={colors.accent} strokeWidth={1.8} /></View><View style={styles.copy}><AppText variant="title" style={styles.title}>{list.name}</AppText><AppText variant="muted">{remaining} {remaining === 1 ? 'item' : 'items'} left</AppText></View></View>
          <AppButton label="Add an item" icon={Plus} onPress={() => setShowForm(true)} style={styles.addButton} />
          {list.items.length ? <AppCard style={styles.card}>{list.items.map((item, index) => <View key={item.id}>{index ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}<Pressable onPress={() => toggleListItem(list.id, item.id)} onLongPress={() => confirmDeleteItem(item.id, item.title)} accessibilityRole="checkbox" accessibilityState={{ checked: item.checked }} accessibilityLabel={item.title} accessibilityHint="Long press to remove this item" style={styles.itemRow}><View style={[styles.check, { backgroundColor: item.checked ? colors.accent : 'transparent', borderColor: item.checked ? colors.accent : colors.border }]}>{item.checked ? <Check size={14} color={colors.onAccent} strokeWidth={2.4} /> : <Circle size={19} color={colors.secondary} strokeWidth={1.5} />}</View><AppText style={[styles.itemTitle, { color: item.checked ? colors.secondary : colors.text, textDecorationLine: item.checked ? 'line-through' : 'none' }]}>{item.title}</AppText></Pressable></View>)}</AppCard> : <EmptyState icon={ShoppingBasket} title="This list is empty" detail="Add the first item whenever you're ready." />}
        </> : <EmptyState icon={ShoppingBasket} title="List not found" detail="It may have been removed from this device." />}
      </AppScreen>
      <FormModal visible={showForm} title="Add an item" onClose={() => setShowForm(false)} onSubmit={saveItem} submitLabel="Add item" disabled={!itemTitle.trim()}>
        <TextField autoFocus label="Item" value={itemTitle} onChangeText={setItemTitle} placeholder="What do you need?" returnKeyType="done" onSubmitEditing={saveItem} />
      </FormModal>
    </>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 22 }, icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1, gap: 4 }, title: { fontSize: 25 },
  addButton: { alignSelf: 'flex-start', marginBottom: 18 }, card: { paddingVertical: 3 }, itemRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12 }, check: { width: 22, height: 22, borderWidth: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, itemTitle: { flex: 1, fontSize: 14 }, divider: { height: StyleSheet.hairlineWidth, marginLeft: 34 },
});
