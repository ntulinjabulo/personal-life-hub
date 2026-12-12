import { getStoredValue, setStoredValue } from '@/services/storage';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { HubData, HubGoal, HubList, HubTask, HubTransaction } from '@/types/hub';

const STORAGE_KEY = 'life-hub:data:v1';
const now = () => new Date().toISOString();
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const starterData: HubData = {
  displayName: '',
  tasks: [
    { id: 'task-groceries', title: 'Pick up groceries', note: '4 items', listId: 'groceries', completed: false, createdAt: now() },
    { id: 'task-dentist', title: 'Book dentist appointment', note: 'Personal', completed: false, createdAt: now() },
  ],
  lists: [{
    id: 'groceries', name: 'Groceries', items: [
      { id: 'milk', title: 'Milk', checked: false }, { id: 'bread', title: 'Bread', checked: false },
      { id: 'apples', title: 'Apples', checked: false }, { id: 'coffee', title: 'Coffee', checked: false },
    ],
  }],
  goals: [
    { id: 'emergency-fund', title: 'Build an emergency fund', description: 'Create a little more breathing room.', progress: 6500, target: 20000, unit: 'R', stepSize: 500, stepLabel: 'Record R 500 saved' },
    { id: 'run-10k', title: 'Run a 10K', description: 'Build up distance at a steady pace.', progress: 4, target: 8, unit: 'weeks', stepSize: 1, stepLabel: 'Mark one week complete' },
    { id: 'read-books', title: 'Read more consistently', description: 'Make a little room for reading.', progress: 3, target: 12, unit: 'books', stepSize: 1, stepLabel: 'Mark one book read' },
  ],
  transactions: [
    { id: 'tx-groceries', title: 'Groceries', category: 'Food & home', amount: 486.2, type: 'expense', date: now() },
    { id: 'tx-salary', title: 'Salary', category: 'Income', amount: 18500, type: 'income', date: new Date(Date.now() - 86400000).toISOString() },
    { id: 'tx-transport', title: 'Transport', category: 'Travel', amount: 320, type: 'expense', date: new Date(Date.now() - 172800000).toISOString() },
  ],
};

type HubActions = {
  data: HubData;
  addTask: (title: string) => void;
  toggleTask: (taskId: string) => void;
  addList: (name: string) => string;
  addListItem: (listId: string, title: string) => void;
  toggleListItem: (listId: string, itemId: string) => void;
  addGoal: (goal: Pick<HubGoal, 'title' | 'target' | 'unit'>) => void;
  completeGoalStep: (goalId: string) => void;
  addTransaction: (transaction: Pick<HubTransaction, 'title' | 'category' | 'amount' | 'type'>) => void;
  setDisplayName: (name: string) => void;
};

const HubDataContext = createContext<HubActions | null>(null);

export function HubDataProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<HubData>(starterData);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getStoredValue(STORAGE_KEY)
      .then((value) => {
        if (!active || !value) return;
        const saved = JSON.parse(value) as Partial<HubData>;
        setData({ ...starterData, ...saved });
      })
      .catch(() => {})
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loaded) setStoredValue(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, loaded]);

  const addTask = useCallback((title: string) => {
    const task: HubTask = { id: makeId(), title: title.trim(), note: 'Today', completed: false, createdAt: now() };
    setData((current) => ({ ...current, tasks: [task, ...current.tasks] }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setData((current) => ({ ...current, tasks: current.tasks.map((task) => task.id === taskId ? { ...task, completed: !task.completed } : task) }));
  }, []);

  const addList = useCallback((name: string) => {
    const list: HubList = { id: makeId(), name: name.trim(), items: [] };
    setData((current) => ({ ...current, lists: [...current.lists, list] }));
    return list.id;
  }, []);

  const addListItem = useCallback((listId: string, title: string) => {
    setData((current) => ({ ...current, lists: current.lists.map((list) => list.id === listId ? { ...list, items: [...list.items, { id: makeId(), title: title.trim(), checked: false }] } : list) }));
  }, []);

  const toggleListItem = useCallback((listId: string, itemId: string) => {
    setData((current) => ({ ...current, lists: current.lists.map((list) => list.id === listId ? { ...list, items: list.items.map((item) => item.id === itemId ? { ...item, checked: !item.checked } : item) } : list) }));
  }, []);

  const addGoal = useCallback((input: Pick<HubGoal, 'title' | 'target' | 'unit'>) => {
    const goal: HubGoal = { id: makeId(), title: input.title.trim(), description: 'A goal you can build toward one step at a time.', progress: 0, target: input.target, unit: input.unit.trim() || 'steps', stepSize: 1, stepLabel: 'Mark one step complete' };
    setData((current) => ({ ...current, goals: [goal, ...current.goals] }));
  }, []);

  const completeGoalStep = useCallback((goalId: string) => {
    setData((current) => ({ ...current, goals: current.goals.map((goal) => goal.id === goalId ? { ...goal, progress: Math.min(goal.target, goal.progress + goal.stepSize) } : goal) }));
  }, []);

  const addTransaction = useCallback((input: Pick<HubTransaction, 'title' | 'category' | 'amount' | 'type'>) => {
    const transaction: HubTransaction = { id: makeId(), ...input, date: now() };
    setData((current) => ({ ...current, transactions: [transaction, ...current.transactions] }));
  }, []);

  const setDisplayName = useCallback((displayName: string) => {
    setData((current) => ({ ...current, displayName: displayName.trim() }));
  }, []);

  const value = useMemo(() => ({ data, addTask, toggleTask, addList, addListItem, toggleListItem, addGoal, completeGoalStep, addTransaction, setDisplayName }), [data, addTask, toggleTask, addList, addListItem, toggleListItem, addGoal, completeGoalStep, addTransaction, setDisplayName]);
  return <HubDataContext.Provider value={value}>{children}</HubDataContext.Provider>;
}

export function useHubData() {
  const context = useContext(HubDataContext);
  if (!context) throw new Error('useHubData must be used inside HubDataProvider');
  return context;
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(amount);
}

export function formatGoalProgress(progress: number, target: number, unit: string) {
  if (unit === 'R') return `${formatMoney(progress)} / ${formatMoney(target)}`;
  return `${progress} / ${target} ${unit}`;
}

export function getTaskNote(task: HubTask, lists: HubList[]) {
  if (!task.listId) return task.note;
  const list = lists.find((item) => item.id === task.listId);
  if (!list) return task.note;
  const remaining = list.items.filter((item) => !item.checked).length;
  return `${list.name} · ${remaining} ${remaining === 1 ? 'item' : 'items'} left`;
}
