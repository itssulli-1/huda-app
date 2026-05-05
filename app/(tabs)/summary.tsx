import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { DateSwitcher } from "@/components/DateSwitcher";
import { SectionCard } from "@/components/SectionCard";
import { StatCard } from "@/components/StatCard";
import { colors, radius, spacing } from "@/constants/theme";
import { exportReport } from "@/lib/pdf";
import { computeSummaryMetrics } from "@/lib/summary";
import { createDefaultDayData, useAppStore } from "@/store/useAppStore";
import type { ExportRange } from "@/types/models";

export default function SummaryScreen() {
  const selectedDate = useAppStore((state) => state.selectedDate);
  const dayMap = useAppStore((state) => state.dayMap);
  const day = useMemo(() => dayMap[selectedDate] ?? createDefaultDayData(selectedDate), [dayMap, selectedDate]);
  const metrics = computeSummaryMetrics(day);
  const [range, setRange] = useState<ExportRange>("daily");

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DateSwitcher />
      <View style={styles.grid}>
        <StatCard label="Tracked mins" value={`${metrics.totalTrackedMinutes}`} />
        <StatCard label="Activities" value={`${metrics.completedActivities}`} tone="accent" />
        <StatCard label="Study mins" value={`${metrics.studyMinutes}`} />
        <StatCard label="Quran mins" value={`${metrics.quranMinutes}`} tone="accent" />
      </View>

      <SectionCard title="Prayer summary">
        <Text style={styles.body}>Performed: {metrics.completedPrayers}/5</Text>
        <Text style={styles.body}>Qaza: {metrics.qazaPrayers}</Text>
        <Text style={styles.body}>Missed: {metrics.missedPrayers}</Text>
        <Text style={styles.body}>Optional completed: {metrics.optionalPrayersCompleted}/5</Text>
      </SectionCard>

      <SectionCard title="Study & Quran summary">
        <Text style={styles.body}>Completed study items: {metrics.completedStudyItems}/5</Text>
        <Text style={styles.body}>Total study minutes: {metrics.studyMinutes}</Text>
        <Text style={styles.body}>Quran recited: {day.quran.done ? "Yes" : "No"}</Text>
      </SectionCard>

      <SectionCard title="Reflection preview">
        <Text style={styles.body}>{day.reflection || "No reflection saved for this day."}</Text>
      </SectionCard>

      <SectionCard title="Summary PDF">
        <View style={styles.rangeRow}>
          {(["daily", "weekly", "monthly", "yearly"] as const).map((item) => {
            const selected = item === range;
            return (
              <Pressable
                key={item}
                style={[styles.rangeChip, selected && styles.rangeChipActive]}
                onPress={() => setRange(item)}
              >
                <Text style={[styles.rangeLabel, selected && styles.rangeLabelActive]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          style={styles.downloadButton}
          onPress={async () => {
            try {
              await exportReport({ dateKey: selectedDate, range, dayMap });
            } catch {
              Alert.alert("Unable to export PDF", "Please try again.");
            }
          }}
        >
          <Text style={styles.downloadLabel}>Download Summary PDF</Text>
        </Pressable>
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  body: {
    color: colors.textMuted,
    lineHeight: 22,
  },
  rangeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  rangeChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  rangeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rangeLabel: {
    color: colors.text,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  rangeLabelActive: {
    color: colors.white,
  },
  downloadButton: {
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  downloadLabel: {
    color: colors.white,
    fontWeight: "800",
  },
});
