import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, spacing, radius, typeScale } from "../constants/theme";
import type { Todo } from "../features/todos/types";

type TodoItemProps = {
  item: Todo;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function TodoItem({ item, onEdit, onDelete }: TodoItemProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.text}>{item.text}</Text>
      <View style={styles.actions}>
        <Pressable
          onPress={() => onEdit(item.id)}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
        >
          <Text style={styles.actionText}>Edit</Text>
        </Pressable>
        <Pressable
          onPress={() => onDelete(item.id)}
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.deleteButtonPressed,
          ]}
        >
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  text: {
    color: colors.textPrimary,
    fontSize: typeScale.body,
    lineHeight: 22,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  actionButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  actionButtonPressed: {
    backgroundColor: colors.accent,
  },
  actionText: {
    color: colors.accent,
    fontWeight: "600",
    fontSize: typeScale.small,
  },
  deleteButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  deleteButtonPressed: {
    backgroundColor: colors.danger,
  },
  deleteText: {
    color: colors.danger,
    fontWeight: "600",
    fontSize: typeScale.small,
  },
});
