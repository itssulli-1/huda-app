import { useMemo } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { DateSwitcher } from "@/components/DateSwitcher";
import { PrayerStatusSelector } from "@/components/PrayerStatusSelector";
import { SectionCard } from "@/components/SectionCard";
import { FARZ_PRAYERS, OPTIONAL_PRAYERS } from "@/constants/studyItems";
import { colors, radius, spacing } from "@/constants/theme";
import { createDefaultDayData, useAppStore } from "@/store/useAppStore";

export default function PrayerTrackerScreen() {
  const selectedDate = useAppStore((state) => state.selectedDate);
  const dayMap = useAppStore((state) => state.dayMap);
  const day = useMemo(() => dayMap[selectedDate] ?? createDefaultDayData(selectedDate), [dayMap, selectedDate]);
  const setPrayerStatus = useAppStore((state) => state.setPrayerStatus);
  const toggleOptionalPrayer = useAppStore((state) => state.toggleOptionalPrayer);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DateSwitcher />
      <SectionCard title="Farz prayers">
        {FARZ_PRAYERS.map((prayer) => (
          <View key={prayer} style={styles.prayerRow}>
            <Text style={styles.prayerName}>{prayer[0].toUpperCase() + prayer.slice(1)}</Text>
            <PrayerStatusSelector value={day.prayers[prayer]} onChange={(value) => setPrayerStatus(selectedDate, prayer, value)} />
          </View>
        ))}
      </SectionCard>

      <SectionCard title="Optional prayers">
        {OPTIONAL_PRAYERS.map((prayer) => (
          <View key={prayer} style={styles.optionalRow}>
            <Text style={styles.prayerName}>{prayer[0].toUpperCase() + prayer.slice(1)}</Text>
            <Switch
              value={Boolean(day.prayers.optional[prayer])}
              onValueChange={() => toggleOptionalPrayer(selectedDate, prayer)}
              trackColor={{ true: colors.primarySoft }}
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
  prayerRow: {
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    backgroundColor: colors.white,
  },
  optionalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    backgroundColor: colors.white,
  },
  prayerName: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 16,
  },
});
