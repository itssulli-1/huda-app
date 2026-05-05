import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "@/constants/theme";

export function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
  },
  text: {
    color: colors.textMuted,
    textAlign: "center",
  },
});
