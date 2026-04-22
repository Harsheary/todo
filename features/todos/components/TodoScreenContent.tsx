import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import DateStrip from "../../../components/DateStrip";
import TodoInput from "../../../components/TodoInput";
import TodoItem from "../../../components/TodoItem";
import { colors, radius, spacing, typeScale } from "../../../constants/theme";
import type { useTodos } from "../hooks/useTodos";

type TodoScreenContentProps = {
  email: string | null | undefined;
  onSignOut: () => void;
  todosState: ReturnType<typeof useTodos>;
};

export default function TodoScreenContent({
  email,
  onSignOut,
  todosState,
}: TodoScreenContentProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Honey Tasks</Text>
        <Pressable onPress={onSignOut} style={styles.signOutButton}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </View>
      <Text style={styles.subtitle}>
        {email ?? "Signed in"} - Keep it simple. Pick a date, then add tasks.
      </Text>

      <View style={styles.panel}>
        <DateStrip
          dates={todosState.dateOptions}
          selectedKey={todosState.selectedDate}
          onSelect={todosState.setSelectedDate}
        />
        <TodoInput
          value={todosState.draft}
          onChangeText={todosState.setDraft}
          onSubmit={todosState.handleSubmit}
          onCancel={todosState.resetDraft}
          isEditing={todosState.isEditing}
        />
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Your Tasks</Text>
        <Text style={styles.listCount}>{todosState.todos.length}</Text>
      </View>

      {todosState.todoMessage ? (
        <Text style={styles.messageText}>{todosState.todoMessage}</Text>
      ) : null}
      {todosState.isLoadingTodos ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : null}

      <FlatList
        data={todosState.todos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          todosState.todos.length ? styles.listContent : styles.emptyList
        }
        renderItem={({ item }) => (
          <TodoItem
            item={item}
            onEdit={todosState.handleEdit}
            onDelete={todosState.handleDelete}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyText}>
              Add a task for this date to get started.
            </Text>
          </View>
        }
        scrollEnabled={!todosState.todoBusy}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
    backgroundColor: colors.background,
  },
  loadingWrap: {
    paddingVertical: spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  signOutButton: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  signOutText: {
    color: colors.accent,
    fontWeight: "700",
    fontSize: typeScale.small,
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
  messageText: {
    color: colors.textMuted,
    fontSize: typeScale.small,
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
