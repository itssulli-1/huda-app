import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/constants/theme";
import type { PrayerStatus } from "@/types/models";

const OPTIONS: PrayerStatus[] = ["performed", "qaza", "missed"];

export function PrayerStatusSelector({
  value,
  onChange,
}: {
  value: PrayerStatus;
  onChange: (value: PrayerStatus) => void;
}) {
  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            style={[styles.chip, selected && styles.selected]}
            onPress={() => onChange(option)}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>
              {option[0].toUpperCase()}
              {option.slice(1)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    color: colors.text,
    fontWeight: "600",
  },
  selectedLabel: {
    color: colors.white,
  },
});
