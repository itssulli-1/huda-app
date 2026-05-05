import { useMemo } from "react";
import { ScrollView, StyleSheet, TextInput } from "react-native";
import { DateSwitcher } from "@/components/DateSwitcher";
import { SectionCard } from "@/components/SectionCard";
import { colors, radius, spacing } from "@/constants/theme";
import { createDefaultDayData, useAppStore } from "@/store/useAppStore";

export default function ReflectionScreen() {
  const selectedDate = useAppStore((state) => state.selectedDate);
  const dayMap = useAppStore((state) => state.dayMap);
  const day = useMemo(() => dayMap[selectedDate] ?? createDefaultDayData(selectedDate), [dayMap, selectedDate]);
  const setReflection = useAppStore((state) => state.setReflection);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DateSwitcher />
      <SectionCard title="Daily reflection">
        <TextInput
          value={day.reflection}
          onChangeText={(value) => setReflection(selectedDate, value)}
          placeholder="What stood out today? What needs gratitude, repair, or intention tomorrow?"
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
          style={styles.input}
        />
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: 980,
    alignSelf: "center",
    padding: spacing.md,
    gap: spacing.md,
  },
  input: {
    minHeight: 220,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    color: colors.text,
  },
});
