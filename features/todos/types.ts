export type Todo = {
  id: string;
  text: string;
  dueDate: string;
};

export type TodoRow = {
  id: string;
  text: string;
  due_date: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
};

export type DateItem = {
  key: string;
  label: string;
  day: string;
};
