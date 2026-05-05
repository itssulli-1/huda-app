import { useMemo } from "react";
import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { DateSwitcher } from "@/components/DateSwitcher";
import { SectionCard } from "@/components/SectionCard";
import { StatCard } from "@/components/StatCard";
import { colors, radius, spacing } from "@/constants/theme";
import { computeSummaryMetrics } from "@/lib/summary";
import { createDefaultDayData, useAppStore } from "@/store/useAppStore";

export default function HomeScreen() {
  const selectedDate = useAppStore((state) => state.selectedDate);
  const dayMap = useAppStore((state) => state.dayMap);
  const day = useMemo(() => dayMap[selectedDate] ?? createDefaultDayData(selectedDate), [dayMap, selectedDate]);
  const metrics = computeSummaryMetrics(day);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>Daily Life & Ibadah Tracker</Text>
      <Text style={styles.title}>A calm offline space for your day.</Text>
      <DateSwitcher />

      <View style={styles.statsGrid}>
        <StatCard label="Tracked minutes" value={`${metrics.totalTrackedMinutes}`} />
        <StatCard label="Farz prayers done" value={`${metrics.completedPrayers}/5`} tone="accent" />
        <StatCard label="Study minutes" value={`${metrics.studyMinutes}`} />
        <StatCard label="Quran minutes" value={`${metrics.quranMinutes}`} tone="accent" />
      </View>

      <SectionCard title="Today overview">
        <Text style={styles.bodyText}>
          {day.timeEntries.length} timeline entries, {day.dailyActivities.length} activities,{" "}
          {metrics.optionalPrayersCompleted} optional prayers, and {day.reflection ? "a saved reflection" : "no reflection yet"}.
        </Text>
      </SectionCard>

      <SectionCard title="Quick access">
        <View style={styles.quickActions}>
          <QuickLink href="/time" label="Time tracker" />
          <QuickLink href="/prayers" label="Prayer tracker" />
          <QuickLink href="/study" label="Study & Quran" />
          <QuickLink href="/reflection" label="Reflection" />
          <QuickLink href="/summary" label="Summary" />
          <QuickLink href="/settings" label="Settings" />
        </View>
      </SectionCard>
    </ScrollView>
  );
}

function QuickLink({ href, label }: { href: "/time" | "/prayers" | "/study" | "/reflection" | "/summary" | "/settings"; label: string }) {
  return (
    <Link href={href} asChild>
      <Pressable style={styles.quickButton}>
        <Text style={styles.quickLabel}>{label}</Text>
      </Pressable>
    </Link>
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
  eyebrow: {
    color: colors.accent,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: colors.text,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  bodyText: {
    color: colors.textMuted,
    lineHeight: 22,
  },
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  quickButton: {
    minWidth: 220,
    flexGrow: 1,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    padding: spacing.md,
  },
  quickLabel: {
    color: colors.white,
    fontWeight: "700",
  },
});
