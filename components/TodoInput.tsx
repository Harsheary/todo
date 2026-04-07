import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import { colors, spacing, radius, typeScale } from "../constants/theme";

type TodoInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isEditing: boolean;
};

export default function TodoInput({
  value,
  onChangeText,
  onSubmit,
  onCancel,
  isEditing,
}: TodoInputProps) {
  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Add a task"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        returnKeyType={isEditing ? "done" : "add"}
        onSubmitEditing={onSubmit}
        blurOnSubmit={false}
      />
      <View style={styles.actions}>
        <Pressable
          onPress={onSubmit}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {isEditing ? "Save" : "Add"}
          </Text>
        </Pressable>
        {isEditing ? (
          <Pressable onPress={onCancel} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: typeScale.body,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  primaryButtonPressed: {
    backgroundColor: colors.accentPressed,
  },
  primaryButtonText: {
    color: colors.background,
    fontWeight: "700",
    fontSize: typeScale.body,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  secondaryButtonText: {
    color: colors.accent,
    fontWeight: "600",
    fontSize: typeScale.body,
  },
});
