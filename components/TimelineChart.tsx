import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/constants/theme";
import { doesEntryCoverHour, HOURS, hourToLabel } from "@/lib/time";
import type { TimeEntry } from "@/types/models";

const slotTitle = (hour: number, entries: TimeEntry[]) => {
  const match = entries.find((entry) => doesEntryCoverHour(entry, hour));
  return match?.title;
};

export function TimelineChart({
  entries,
  selectedHours,
  onPressHour,
  onLongPressHour,
}: {
  entries: TimeEntry[];
  selectedHours: number[];
  onPressHour: (hour: number) => void;
  onLongPressHour: (hour: number) => void;
}) {
  return (
    <View style={styles.wrapper}>
      {HOURS.map((hour) => {
        const title = slotTitle(hour, entries);
        const selected = selectedHours.includes(hour);
        return (
          <Pressable
            key={hour}
            style={[styles.row, title && styles.rowFilled, selected && styles.rowSelected]}
            onPress={() => onPressHour(hour)}
            onLongPress={() => onLongPressHour(hour)}
            delayLongPress={220}
          >
            <Text style={styles.hour}>{hourToLabel(hour)}</Text>
            <Text style={[styles.activity, !title && styles.placeholder]}>
              {title ? title : selected ? "Selected hour" : "Tap to add one-hour block"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    padding: spacing.sm,
  },
  rowFilled: {
    backgroundColor: colors.primarySoft,
  },
  rowSelected: {
    borderColor: colors.accent,
    borderWidth: 2,
    backgroundColor: "#efe1d1",
  },
  hour: {
    width: 88,
    color: colors.text,
    fontWeight: "700",
  },
  activity: {
    flex: 1,
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
});
