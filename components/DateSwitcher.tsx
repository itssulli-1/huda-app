import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/constants/theme";
import { formatLongDate, shiftDateKey } from "@/lib/date";
import { useAppStore } from "@/store/useAppStore";

export function DateSwitcher() {
  const selectedDate = useAppStore((state) => state.selectedDate);
  const setSelectedDate = useAppStore((state) => state.setSelectedDate);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.button} onPress={() => setSelectedDate(shiftDateKey(selectedDate, -1))}>
        <Text style={styles.buttonLabel}>Previous</Text>
      </Pressable>
      <View style={styles.center}>
        <Text style={styles.date}>{formatLongDate(selectedDate)}</Text>
      </View>
      <Pressable style={styles.button} onPress={() => setSelectedDate(shiftDateKey(selectedDate, 1))}>
        <Text style={styles.buttonLabel}>Next</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  center: {
    flex: 1,
    alignItems: "center",
  },
  button: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  buttonLabel: {
    color: colors.primary,
    fontWeight: "600",
  },
  date: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
});
