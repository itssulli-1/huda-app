import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/constants/theme";

type Props = {
  label: string;
  value: string;
  tone?: "primary" | "accent";
};

export function StatCard({ label, value, tone = "primary" }: Props) {
  return (
    <View style={[styles.card, tone === "accent" && styles.accentCard]}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  accentCard: {
    backgroundColor: "#efe1d1",
  },
  value: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.primary,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
