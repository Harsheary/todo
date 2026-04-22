import { insforge } from "../../../lib/insforge";
import type { Todo, TodoRow } from "../types";

type ServiceError = { message?: string } | null;

const normalizeTodoRows = (data: unknown): Todo[] => {
  const rows = Array.isArray(data) ? (data as TodoRow[]) : [];
  return rows
    .filter(
      (row) =>
        typeof row.id === "string" &&
        typeof row.text === "string" &&
        typeof row.due_date === "string"
    )
    .map((row) => ({
      id: row.id,
      text: row.text,
      dueDate: row.due_date,
    }));
};

export const fetchTodosByDate = async (
  userId: string,
  dueDate: string
): Promise<{ data: Todo[]; error: ServiceError }> => {
  const { data, error } = await insforge.database
    .from("todos")
    .select("*")
    .eq("user_id", userId)
    .eq("due_date", dueDate)
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], error };
  }

  return { data: normalizeTodoRows(data), error: null };
};

export const createTodo = async (params: {
  userId: string;
  text: string;
  dueDate: string;
}): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.database.from("todos").insert([
    {
      user_id: params.userId,
      text: params.text,
      due_date: params.dueDate,
    },
  ]);

  return { error };
};

export const updateTodo = async (params: {
  id: string;
  userId: string;
  text: string;
  dueDate: string;
}): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.database
    .from("todos")
    .update({
      text: params.text,
      due_date: params.dueDate,
      updated_at: new Date().toISOString(),
    })
    .eq("id", params.id)
    .eq("user_id", params.userId);

  return { error };
};

export const removeTodo = async (params: {
  id: string;
  userId: string;
}): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.database
    .from("todos")
    .delete()
    .eq("id", params.id)
    .eq("user_id", params.userId);

  return { error };
};
