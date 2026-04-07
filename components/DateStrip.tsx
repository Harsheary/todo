import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { colors, spacing, radius, typeScale } from "../constants/theme";

type DateItem = {
  key: string;
  label: string;
  day: string;
};

type DateStripProps = {
  dates: DateItem[];
  selectedKey: string;
  onSelect: (key: string) => void;
};

export default function DateStrip({
  dates,
  selectedKey,
  onSelect,
}: DateStripProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pick a date</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroller}
      >
        {dates.map((item) => {
          const isSelected = item.key === selectedKey;
          return (
            <Pressable
              key={item.key}
              onPress={() => onSelect(item.key)}
              style={({ pressed }) => [
                styles.dateCard,
                isSelected && styles.dateCardSelected,
                pressed && styles.dateCardPressed,
              ]}
            >
              <Text style={[styles.day, isSelected && styles.daySelected]}>
                {item.day}
              </Text>
              <Text style={[styles.label, isSelected && styles.labelSelected]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    fontSize: typeScale.subheading,
    fontWeight: "700",
  },
  scroller: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  dateCard: {
    width: 84,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    gap: 2,
  },
  dateCardSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  dateCardPressed: {
    opacity: 0.8,
  },
  day: {
    color: colors.textMuted,
    fontSize: typeScale.small,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  daySelected: {
    color: colors.background,
  },
  label: {
    color: colors.textPrimary,
    fontSize: typeScale.body,
    fontWeight: "700",
  },
  labelSelected: {
    color: colors.background,
  },
});
