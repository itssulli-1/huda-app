import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { DateSwitcher } from "@/components/DateSwitcher";
import { EmptyState } from "@/components/EmptyState";
import { SectionCard } from "@/components/SectionCard";
import { TimelineChart } from "@/components/TimelineChart";
import { colors, radius, spacing } from "@/constants/theme";
import { sortEntries } from "@/lib/summary";
import { formatTimeLabel, HOURS, toTimeValue } from "@/lib/time";
import { createDefaultDayData, useAppStore } from "@/store/useAppStore";

export default function TimeTrackerScreen() {
  const selectedDate = useAppStore((state) => state.selectedDate);
  const dayMap = useAppStore((state) => state.dayMap);
  const day = useMemo(() => dayMap[selectedDate] ?? createDefaultDayData(selectedDate), [dayMap, selectedDate]);
  const saveTimeEntry = useAppStore((state) => state.saveTimeEntry);
  const deleteTimeEntry = useAppStore((state) => state.deleteTimeEntry);
  const addDailyActivity = useAppStore((state) => state.addDailyActivity);
  const deleteDailyActivity = useAppStore((state) => state.deleteDailyActivity);

  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("09:00");
  const [activityTitle, setActivityTitle] = useState("");
  const [activityDuration, setActivityDuration] = useState("30");
  const [selectedHours, setSelectedHours] = useState<number[]>([]);
  const [selectionTitle, setSelectionTitle] = useState("");
  const [isMultiSelect, setIsMultiSelect] = useState(false);

  const submitTime = () => {
    const result = saveTimeEntry(selectedDate, { title, startTime, endTime });
    if (!result.ok) {
      Alert.alert("Unable to save entry", result.message);
      return;
    }
    setTitle("");
  };

  const selectSingleHour = (hour: number) => {
    if (isMultiSelect) {
      setSelectedHours((current) =>
        current.includes(hour) ? current.filter((item) => item !== hour) : [...current, hour].sort((a, b) => a - b),
      );
      return;
    }

    setSelectedHours([hour]);
    const existingTitle = day.timeEntries.find((entry) => entry.startTime === toTimeValue(hour))?.title;
    setSelectionTitle(existingTitle ?? "");
  };

  const toggleMultiSelectHour = (hour: number) => {
    setIsMultiSelect(true);
    setSelectedHours((current) =>
      current.includes(hour) ? current.filter((item) => item !== hour) : [...current, hour].sort((a, b) => a - b),
    );
  };

  const clearSelection = () => {
    setSelectedHours([]);
    setSelectionTitle("");
    setIsMultiSelect(false);
  };

  const assignSelectedHours = () => {
    if (!selectionTitle.trim() || !selectedHours.length) {
      Alert.alert("Missing details", "Select one or more hours and add an activity title.");
      return;
    }

    const results = selectedHours.map((hour) =>
      saveTimeEntry(selectedDate, {
        title: selectionTitle.trim(),
        startTime: toTimeValue(hour),
        endTime: toTimeValue((hour + 1) % 24),
      }),
    );

    const failures = results.filter((result) => !result.ok);
    if (failures.length) {
      Alert.alert("Some hours could not be saved", failures[0]?.message ?? "Please review the selected hours.");
    }

    if (results.some((result) => result.ok)) {
      clearSelection();
    }
  };

  const selectedHourLabels = selectedHours
    .slice()
    .sort((left, right) => HOURS.indexOf(left) - HOURS.indexOf(right))
    .map((hour) => formatTimeLabel(toTimeValue(hour)))
    .join(", ");

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DateSwitcher />

      <SectionCard title="Timeline">
        <TimelineChart
          entries={day.timeEntries}
          selectedHours={selectedHours}
          onPressHour={selectSingleHour}
          onLongPressHour={toggleMultiSelectHour}
        />
        <Text style={styles.helperText}>
          Tap once to prepare a single hour. Long press to start multi-select and assign one activity to multiple hours.
        </Text>
      </SectionCard>

      {selectedHours.length ? (
        <SectionCard title={isMultiSelect ? "Assign selected hours" : "Assign selected hour"}>
          <Text style={styles.selectionSummary}>{selectedHourLabels}</Text>
          <TextInput
            value={selectionTitle}
            onChangeText={setSelectionTitle}
            placeholder="Activity title for selected hours"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
          <View style={styles.inline}>
            <Pressable style={[styles.primaryButton, styles.flex]} onPress={assignSelectedHours}>
              <Text style={styles.primaryLabel}>Assign activity</Text>
            </Pressable>
            <Pressable style={[styles.ghostButton, styles.flex]} onPress={clearSelection}>
              <Text style={styles.ghostLabel}>Clear</Text>
            </Pressable>
          </View>
        </SectionCard>
      ) : null}

      <SectionCard title="Add time range">
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Activity title"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <View style={styles.inline}>
          <TextInput
            value={startTime}
            onChangeText={setStartTime}
            placeholder="Start HH:MM"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.flex]}
          />
          <TextInput
            value={endTime}
            onChangeText={setEndTime}
            placeholder="End HH:MM"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.flex]}
          />
        </View>
        <Pressable style={styles.primaryButton} onPress={submitTime}>
          <Text style={styles.primaryLabel}>Save time entry</Text>
        </Pressable>
      </SectionCard>

      <SectionCard title="Entries list">
        {day.timeEntries.length ? (
          sortEntries(day.timeEntries).map((entry) => (
            <View key={entry.id} style={styles.listRow}>
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{entry.title}</Text>
                <Text style={styles.rowMeta}>
                  {formatTimeLabel(entry.startTime)} - {formatTimeLabel(entry.endTime)}
                </Text>
              </View>
              <Pressable onPress={() => deleteTimeEntry(selectedDate, entry.id)}>
                <Text style={styles.delete}>Delete</Text>
              </Pressable>
            </View>
          ))
        ) : (
          <EmptyState message="No timeline entries yet for this day." />
        )}
      </SectionCard>

      <SectionCard title="Daily activity log">
        <TextInput
          value={activityTitle}
          onChangeText={setActivityTitle}
          placeholder="Activity title"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <TextInput
          value={activityDuration}
          onChangeText={setActivityDuration}
          placeholder="Duration in minutes"
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          style={styles.input}
        />
        <Pressable
          style={styles.secondaryButton}
          onPress={() => {
            addDailyActivity(selectedDate, {
              title: activityTitle.trim() || "General activity",
              duration: Number(activityDuration) || undefined,
            });
            setActivityTitle("");
          }}
        >
          <Text style={styles.secondaryLabel}>Add activity</Text>
        </Pressable>
        {day.dailyActivities.length ? (
          day.dailyActivities.map((activity) => (
            <View key={activity.id} style={styles.listRow}>
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{activity.title}</Text>
                <Text style={styles.rowMeta}>{activity.duration ? `${activity.duration} minutes` : "No duration"}</Text>
              </View>
              <Pressable onPress={() => deleteDailyActivity(selectedDate, activity.id)}>
                <Text style={styles.delete}>Delete</Text>
              </Pressable>
            </View>
          ))
        ) : (
          <EmptyState message="No custom activities logged yet." />
        )}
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
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
  },
  inline: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  helperText: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  selectionSummary: {
    color: colors.primary,
    fontWeight: "700",
    lineHeight: 22,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  primaryLabel: {
    color: colors.white,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  secondaryLabel: {
    color: colors.primary,
    fontWeight: "700",
  },
  ghostButton: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  ghostLabel: {
    color: colors.text,
    fontWeight: "700",
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    backgroundColor: colors.white,
  },
  rowTitle: {
    color: colors.text,
    fontWeight: "700",
  },
  rowMeta: {
    color: colors.textMuted,
  },
  delete: {
    color: colors.danger,
    fontWeight: "700",
  },
});
