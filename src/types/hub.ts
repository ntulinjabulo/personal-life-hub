export type HubTask = {
  id: string;
  title: string;
  note: string;
  listId?: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  /** When the task is due (end of the selected day, ISO string). */
  dueAt?: string;
  /** When the reminder notification should fire (ISO string). */
  reminderAt?: string;
  /** Identifier returned by expo-notifications for the scheduled reminder. */
  notificationId?: string;
};

export type HubListItem = { id: string; title: string; checked: boolean };

export type HubList = {
  id: string;
  name: string;
  items: HubListItem[];
};

export type HubGoal = {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  unit: string;
  stepSize: number;
  stepLabel: string;
};

export type HubTransaction = {
  id: string;
  title: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
};

export type HubData = {
  tasks: HubTask[];
  lists: HubList[];
  goals: HubGoal[];
  transactions: HubTransaction[];
  displayName: string;
  /** Ask for biometrics or the device PIN before showing app content. */
  appLock: boolean;
};
