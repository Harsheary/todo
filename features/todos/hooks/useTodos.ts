import { useCallback, useEffect, useMemo, useState } from "react";
import type { AuthUser } from "../../auth/types";
import {
  createTodo,
  fetchTodosByDate,
  removeTodo,
  updateTodo,
} from "../services/todoService";
import { makeDateList, toDateKey } from "../utils/date";
import type { Todo } from "../types";

export const useTodos = (currentUser: AuthUser | null) => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoadingTodos, setIsLoadingTodos] = useState(false);
  const [todoBusy, setTodoBusy] = useState(false);
  const [todoMessage, setTodoMessage] = useState<string | null>(null);

  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));

  const isEditing = useMemo(() => editingId !== null, [editingId]);
  const dateOptions = useMemo(() => makeDateList(14), []);

  const resetDraft = useCallback(() => {
    setDraft("");
    setEditingId(null);
  }, []);

  const clearState = useCallback(() => {
    setTodos([]);
    setDraft("");
    setEditingId(null);
    setTodoMessage(null);
  }, []);

  const loadTodosForDate = useCallback(async () => {
    if (!currentUser) {
      setTodos([]);
      return;
    }

    setIsLoadingTodos(true);
    setTodoMessage(null);

    const { data, error } = await fetchTodosByDate(currentUser.id, selectedDate);
    if (error) {
      setTodoMessage(error.message ?? "Failed to load todos.");
      setTodos([]);
      setIsLoadingTodos(false);
      return;
    }

    setTodos(data);
    setIsLoadingTodos(false);
  }, [currentUser, selectedDate]);

  useEffect(() => {
    if (!currentUser) {
      setTodos([]);
      return;
    }
    void loadTodosForDate();
  }, [currentUser, loadTodosForDate]);

  const handleSubmit = useCallback(async () => {
    if (!currentUser) return;
    const trimmed = draft.trim();
    if (!trimmed) return;

    setTodoBusy(true);
    setTodoMessage(null);

    if (editingId) {
      const { error } = await updateTodo({
        id: editingId,
        userId: currentUser.id,
        text: trimmed,
        dueDate: selectedDate,
      });
      if (error) {
        setTodoBusy(false);
        setTodoMessage(error.message ?? "Failed to update todo.");
        return;
      }

      await loadTodosForDate();
      setTodoBusy(false);
      return;
    }

    const { error } = await createTodo({
      userId: currentUser.id,
      text: trimmed,
      dueDate: selectedDate,
    });

    if (error) {
      setTodoBusy(false);
      setTodoMessage(error.message ?? "Failed to add todo.");
      return;
    }

    await loadTodosForDate();
    setDraft("");
    setTodoBusy(false);
  }, [currentUser, draft, editingId, loadTodosForDate, selectedDate]);

  const handleDelete = useCallback(
    async (id: string) => {
      if (!currentUser) return;

      setTodoBusy(true);
      setTodoMessage(null);

      const { error } = await removeTodo({ id, userId: currentUser.id });
      if (error) {
        setTodoBusy(false);
        setTodoMessage(error.message ?? "Failed to delete todo.");
        return;
      }

      await loadTodosForDate();
      if (editingId === id) {
        resetDraft();
      }
      setTodoBusy(false);
    },
    [currentUser, editingId, loadTodosForDate, resetDraft]
  );

  const handleEdit = useCallback(
    (id: string) => {
      const current = todos.find((item) => item.id === id);
      if (!current) return;
      setDraft(current.text);
      setEditingId(id);
      setSelectedDate(current.dueDate);
    },
    [todos]
  );

  return useMemo(
    () => ({
      todos,
      isLoadingTodos,
      todoBusy,
      todoMessage,
      draft,
      isEditing,
      selectedDate,
      dateOptions,
      setDraft,
      setSelectedDate,
      resetDraft,
      clearState,
      handleSubmit,
      handleDelete,
      handleEdit,
    }),
    [
      clearState,
      dateOptions,
      draft,
      handleDelete,
      handleEdit,
      handleSubmit,
      isEditing,
      isLoadingTodos,
      resetDraft,
      selectedDate,
      todoBusy,
      todoMessage,
      todos,
    ]
  );
};
