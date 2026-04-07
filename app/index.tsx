import { useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  StatusBar,
} from "react-native";
import TodoInput from "../components/TodoInput";
import TodoItem from "../components/TodoItem";
import DateStrip from "../components/DateStrip";
import { colors, spacing, radius, typeScale } from "../constants/theme";

type Todo = {
  id: string;
  text: string;
  dueDate: string;
  createdAt: number;
  updatedAt?: number;
};

const makeId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const toDateKey = (date: Date) => date.toISOString().slice(0, 10);

const makeDateList = (days: number) => {
  const today = new Date();
  const items = [] as { key: string; label: string; day: string }[];
  for (let i = 0; i < days; i += 1) {
    const next = new Date(today);
    next.setDate(today.getDate() + i);
    const key = toDateKey(next);
    items.push({
      key,
      label: next.getDate().toString(),
      day: next.toLocaleDateString("en-US", { weekday: "short" }),
    });
  }
  return items;
};

export default function Index() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));

  const isEditing = useMemo(() => editingId !== null, [editingId]);
  const dateOptions = useMemo(() => makeDateList(14), []);
  const visibleTodos = useMemo(
    () => todos.filter((item) => item.dueDate === selectedDate),
    [todos, selectedDate]
  );

  const resetDraft = () => {
    setDraft("");
    setEditingId(null);
  };

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (editingId) {
      setTodos((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                text: trimmed,
                dueDate: selectedDate,
                updatedAt: Date.now(),
              }
            : item
        )
      );
      resetDraft();
      return;
    }

    const newTodo: Todo = {
      id: makeId(),
      text: trimmed,
      dueDate: selectedDate,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
    setDraft("");
  };

  const handleDelete = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetDraft();
    }
  };

  const handleEdit = (id: string) => {
    const current = todos.find((item) => item.id === id);
    if (!current) return;
    setDraft(current.text);
    setEditingId(id);
    setSelectedDate(current.dueDate);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <Text style={styles.title}>Honey Tasks</Text>
        <Text style={styles.subtitle}>
          Keep it simple. Pick a date, then add tasks.
        </Text>

        <View style={styles.panel}>
          <DateStrip
            dates={dateOptions}
            selectedKey={selectedDate}
            onSelect={setSelectedDate}
          />
          <TodoInput
            value={draft}
            onChangeText={setDraft}
            onSubmit={handleSubmit}
            onCancel={resetDraft}
            isEditing={isEditing}
          />
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Your Tasks</Text>
          <Text style={styles.listCount}>{visibleTodos.length}</Text>
        </View>

        <FlatList
          data={visibleTodos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={
            visibleTodos.length ? styles.listContent : styles.emptyList
          }
          renderItem={({ item }) => (
            <TodoItem item={item} onEdit={handleEdit} onDelete={handleDelete} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No tasks yet</Text>
              <Text style={styles.emptyText}>
                Add a task for this date to get started.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
    backgroundColor: colors.background,
  },
  title: {
    color: colors.accent,
    fontSize: typeScale.heading,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typeScale.body,
    marginTop: -spacing.sm,
  },
  panel: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.lg,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listTitle: {
    color: colors.textPrimary,
    fontSize: typeScale.subheading,
    fontWeight: "700",
  },
  listCount: {
    color: colors.background,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    fontWeight: "700",
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: spacing.xl,
  },
  emptyState: {
    alignItems: "center",
    gap: spacing.xs,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: typeScale.subheading,
    fontWeight: "700",
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typeScale.body,
  },
});
