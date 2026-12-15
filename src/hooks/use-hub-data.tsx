import { getStoredValue, setStoredValue } from '@/services/storage';
import { cancelTaskReminder, scheduleTaskReminder } from '@/services/notifications';
import { isPast } from '@/utils/dates';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { HubData, HubGoal, HubList, HubTask, HubTransaction } from '@/types/hub';

const STORAGE_KEY = 'life-hub:data:v2';
const now = () => new Date().toISOString();
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const starterData: HubData = {
  displayName: '',
  tasks: [],
  lists: [],
  goals: [],
  transactions: [],
  appLock: false,
};

export type TaskInput = { title: string; dueAt?: string; reminderAt?: string };

type HubActions = {
  data: HubData;
  loaded: boolean;
  addTask: (input: TaskInput) => Promise<string>;
  updateTask: (taskId: string, input: TaskInput) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addList: (name: string) => string;
  addListItem: (listId: string, title: string) => void;
  toggleListItem: (listId: string, itemId: string) => void;
  deleteListItem: (listId: string, itemId: string) => void;
  deleteList: (listId: string) => void;
  addGoal: (goal: Pick<HubGoal, 'title' | 'target' | 'unit'>) => void;
  completeGoalStep: (goalId: string) => void;
  adjustGoalProgress: (goalId: string, delta: number) => void;
  deleteGoal: (goalId: string) => void;
  addTransaction: (transaction: Pick<HubTransaction, 'title' | 'category' | 'amount' | 'type'>) => void;
  deleteTransaction: (transactionId: string) => void;
  setDisplayName: (name: string) => void;
  setAppLock: (enabled: boolean) => void;
};

const HubDataContext = createContext<HubActions | null>(null);

function normalizeData(saved: Partial<HubData> | null): HubData {
  return {
    displayName: typeof saved?.displayName === 'string' ? saved.displayName : '',
    tasks: Array.isArray(saved?.tasks) ? saved.tasks : [],
    lists: Array.isArray(saved?.lists) ? saved.lists : [],
    goals: Array.isArray(saved?.goals) ? saved.goals : [],
    transactions: Array.isArray(saved?.transactions) ? saved.transactions : [],
    appLock: saved?.appLock === true,
  };
}

export function HubDataProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<HubData>(starterData);
  const [loaded, setLoaded] = useState(false);
  const dataRef = useRef(data);

  useEffect(() => { dataRef.current = data; }, [data]);

  useEffect(() => {
    let active = true;
    getStoredValue(STORAGE_KEY)
      .then((value) => {
        if (!active || !value) return;
        const saved = JSON.parse(value) as Partial<HubData>;
        setData(normalizeData(saved));
      })
      .catch(() => {})
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loaded) setStoredValue(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, loaded]);

  const addTask = useCallback(async (input: TaskInput) => {
    const id = makeId();
    const title = input.title.trim();
    let notificationId: string | undefined;
    if (input.reminderAt) notificationId = (await scheduleTaskReminder(id, title, input.reminderAt)) ?? undefined;
    const task: HubTask = { id, title, note: '', completed: false, createdAt: now(), dueAt: input.dueAt, reminderAt: input.reminderAt, notificationId };
    setData((current) => ({ ...current, tasks: [task, ...current.tasks] }));
    return id;
  }, []);

  const updateTask = useCallback(async (taskId: string, input: TaskInput) => {
    const existing = dataRef.current.tasks.find((task) => task.id === taskId);
    if (!existing) return;
    await cancelTaskReminder(existing.notificationId);
    const title = input.title.trim();
    let notificationId: string | undefined;
    if (!existing.completed && input.reminderAt) notificationId = (await scheduleTaskReminder(taskId, title, input.reminderAt)) ?? undefined;
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) => task.id === taskId ? { ...task, title, dueAt: input.dueAt, reminderAt: input.reminderAt, notificationId } : task),
    }));
  }, []);

  const toggleTask = useCallback(async (taskId: string) => {
    const task = dataRef.current.tasks.find((item) => item.id === taskId);
    if (!task) return;
    const completed = !task.completed;
    let notificationId = task.notificationId;
    if (completed) {
      await cancelTaskReminder(notificationId);
      notificationId = undefined;
    } else if (task.reminderAt && !isPast(task.reminderAt)) {
      notificationId = (await scheduleTaskReminder(task.id, task.title, task.reminderAt)) ?? undefined;
    }
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((item) => item.id === taskId ? { ...item, completed, completedAt: completed ? now() : undefined, notificationId } : item),
    }));
  }, []);

  const deleteTask = useCallback(async (taskId: string) => {
    const task = dataRef.current.tasks.find((item) => item.id === taskId);
    await cancelTaskReminder(task?.notificationId);
    setData((current) => ({ ...current, tasks: current.tasks.filter((item) => item.id !== taskId) }));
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

  const deleteListItem = useCallback((listId: string, itemId: string) => {
    setData((current) => ({ ...current, lists: current.lists.map((list) => list.id === listId ? { ...list, items: list.items.filter((item) => item.id !== itemId) } : list) }));
  }, []);

  const deleteList = useCallback((listId: string) => {    setData((current) => ({ ...current, lists: current.lists.filter((list) => list.id !== listId) }));
  }, []);

  const addGoal = useCallback((input: Pick<HubGoal, 'title' | 'target' | 'unit'>) => {
    const goal: HubGoal = { id: makeId(), title: input.title.trim(), description: 'A goal you can build toward one step at a time.', progress: 0, target: input.target, unit: input.unit.trim() || 'steps', stepSize: 1, stepLabel: 'Mark one step complete' };
    setData((current) => ({ ...current, goals: [goal, ...current.goals] }));
  }, []);

  const adjustGoalProgress = useCallback((goalId: string, delta: number) => {
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === goalId ? { ...goal, progress: Math.max(0, Math.min(goal.target, goal.progress + delta)) } : goal),
    }));
  }, []);

  const completeGoalStep = useCallback((goalId: string) => {
    setData((current) => ({ ...current, goals: current.goals.map((goal) => goal.id === goalId ? { ...goal, progress: Math.min(goal.target, goal.progress + goal.stepSize) } : goal) }));
  }, []);

  const deleteGoal = useCallback((goalId: string) => {
    setData((current) => ({ ...current, goals: current.goals.filter((goal) => goal.id !== goalId) }));
  }, []);

  const addTransaction = useCallback((input: Pick<HubTransaction, 'title' | 'category' | 'amount' | 'type'>) => {
    const transaction: HubTransaction = { id: makeId(), ...input, date: now() };
    setData((current) => ({ ...current, transactions: [transaction, ...current.transactions] }));
  }, []);

  const deleteTransaction = useCallback((transactionId: string) => {
    setData((current) => ({ ...current, transactions: current.transactions.filter((item) => item.id !== transactionId) }));
  }, []);

  const setDisplayName = useCallback((displayName: string) => {
    setData((current) => ({ ...current, displayName: displayName.trim() }));
  }, []);

  const setAppLock = useCallback((appLock: boolean) => {
    setData((current) => ({ ...current, appLock }));
  }, []);

  const value = useMemo(() => ({ data, loaded, addTask, updateTask, toggleTask, deleteTask, addList, addListItem, toggleListItem, deleteListItem, deleteList, addGoal, completeGoalStep, adjustGoalProgress, deleteGoal, addTransaction, deleteTransaction, setDisplayName, setAppLock }), [data, loaded, addTask, updateTask, toggleTask, deleteTask, addList, addListItem, toggleListItem, deleteListItem, deleteList, addGoal, completeGoalStep, adjustGoalProgress, deleteGoal, addTransaction, deleteTransaction, setDisplayName, setAppLock]);
  return <HubDataContext.Provider value={value}>{children}</HubDataContext.Provider>;
}

export function useHubData() {
  const context = useContext(HubDataContext);
  if (!context) throw new Error('useHubData must be used inside HubDataProvider');
  return context;
}

export function compareTasks(left: HubTask, right: HubTask) {
  const leftDue = left.dueAt ? new Date(left.dueAt).getTime() : Number.POSITIVE_INFINITY;
  const rightDue = right.dueAt ? new Date(right.dueAt).getTime() : Number.POSITIVE_INFINITY;
  if (leftDue !== rightDue) return leftDue - rightDue;
  return left.createdAt.localeCompare(right.createdAt);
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
