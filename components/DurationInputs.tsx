import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, radius, spacing } from "@/constants/theme";
import { minutesToDurationParts, normalizeDurationParts } from "@/lib/time";

type Props = {
  label: string;
  value: number;
  onChange: (totalMinutes: number) => void;
};

export function DurationInputs({ label, value, onChange }: Props) {
  const parts = minutesToDurationParts(value);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Hours</Text>
          <TextInput
            value={String(parts.hours)}
            onChangeText={(nextHours) => onChange(normalizeDurationParts(nextHours, String(parts.minutes)).totalMinutes)}
            keyboardType="numeric"
            style={styles.input}
            placeholder="0"
            placeholderTextColor={colors.textMuted}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Minutes</Text>
          <TextInput
            value={String(parts.minutes)}
            onChangeText={(nextMinutes) => onChange(normalizeDurationParts(String(parts.hours), nextMinutes).totalMinutes)}
            keyboardType="numeric"
            style={styles.input}
            placeholder="0"
            placeholderTextColor={colors.textMuted}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  field: {
    flex: 1,
    gap: 6,
  },
  fieldLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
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
});
