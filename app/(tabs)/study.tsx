import { useMemo } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { DateSwitcher } from "@/components/DateSwitcher";
import { DurationInputs } from "@/components/DurationInputs";
import { SectionCard } from "@/components/SectionCard";
import { colors, radius, spacing } from "@/constants/theme";
import { createDefaultDayData, useAppStore } from "@/store/useAppStore";

export default function StudyScreen() {
  const selectedDate = useAppStore((state) => state.selectedDate);
  const dayMap = useAppStore((state) => state.dayMap);
  const day = useMemo(() => dayMap[selectedDate] ?? createDefaultDayData(selectedDate), [dayMap, selectedDate]);
  const setQuranProgress = useAppStore((state) => state.setQuranProgress);
  const setStudyProgress = useAppStore((state) => state.setStudyProgress);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DateSwitcher />
      <SectionCard title="Quran recitation">
        <View style={styles.row}>
          <Text style={styles.label}>Completed today</Text>
          <Switch
            value={day.quran.done}
            onValueChange={(value) => setQuranProgress(selectedDate, value, day.quran.duration)}
            trackColor={{ true: colors.primarySoft }}
          />
        </View>
        <DurationInputs
          label="Time spent"
          value={day.quran.duration}
          onChange={(value) => setQuranProgress(selectedDate, day.quran.done, value)}
        />
      </SectionCard>

      <SectionCard title="Study books">
        {day.studies.map((study) => (
          <View key={study.name} style={styles.studyCard}>
            <View style={styles.row}>
              <Text style={styles.label}>{study.name}</Text>
              <Switch
                value={study.done}
                onValueChange={(value) => setStudyProgress(selectedDate, study.name, { done: value })}
                trackColor={{ true: colors.primarySoft }}
              />
            </View>
            <DurationInputs
              label="Time spent"
              value={study.duration}
              onChange={(value) => setStudyProgress(selectedDate, study.name, { duration: value })}
            />
          </View>
        ))}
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
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    color: colors.text,
    fontWeight: "700",
  },
  studyCard: {
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    backgroundColor: colors.white,
  },
});
