export type HubTask = {
  id: string;
  title: string;
  note: string;
  listId?: string;
  completed: boolean;
  createdAt: string;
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
};
