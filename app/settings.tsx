import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { ReminderEditor } from "@/components/ReminderEditor";
import { SectionCard } from "@/components/SectionCard";
import { colors, radius, spacing } from "@/constants/theme";
import { useAppStore } from "@/store/useAppStore";
import type { ReminderProfile } from "@/types/models";

export default function SettingsScreen() {
  const settings = useAppStore((state) => state.settings);
  const syncReminderPermission = useAppStore((state) => state.syncReminderPermission);
  const saveReminder = useAppStore((state) => state.saveReminder);
  const deleteReminder = useAppStore((state) => state.deleteReminder);
  const toggleReminderEnabled = useAppStore((state) => state.toggleReminderEnabled);
  const [editing, setEditing] = useState<ReminderProfile | null>(null);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionCard title="Notifications">
        <View style={styles.permissionRow}>
          <View style={styles.flex}>
            <Text style={styles.title}>Permissions granted</Text>
            <Text style={styles.meta}>
              {settings.notificationsEnabled ? "Notifications are ready." : "Request access to schedule reminders."}
            </Text>
          </View>
          <Pressable
            style={styles.secondaryButton}
            onPress={async () => {
              const ok = await syncReminderPermission();
              Alert.alert(ok ? "Permission granted" : "Permission denied");
            }}
          >
            <Text style={styles.secondaryLabel}>Request</Text>
          </Pressable>
        </View>
      </SectionCard>

      <SectionCard title={editing ? "Edit reminder" : "New reminder"}>
        <ReminderEditor
          initial={editing}
          onSave={async (value) => {
            await saveReminder(value, editing?.id);
            setEditing(null);
          }}
        />
      </SectionCard>

      <SectionCard title="Saved reminders">
        {settings.reminders.length ? (
          settings.reminders.map((reminder) => (
            <View key={reminder.id} style={styles.reminderRow}>
              <View style={styles.flex}>
                <Text style={styles.title}>
                  {reminder.title} · {reminder.time}
                </Text>
                <Text style={styles.meta}>
                  {reminder.category} · {reminder.sound} · {reminder.note || "No note"}
                </Text>
              </View>
              <Switch
                value={reminder.enabled}
                onValueChange={(value) => toggleReminderEnabled(reminder.id, value)}
                trackColor={{ true: colors.primarySoft }}
              />
              <Pressable onPress={() => setEditing(reminder)}>
                <Text style={styles.edit}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => deleteReminder(reminder.id)}>
                <Text style={styles.delete}>Delete</Text>
              </Pressable>
            </View>
          ))
        ) : (
          <Text style={styles.meta}>No reminders created yet.</Text>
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
  permissionRow: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center",
  },
  flex: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontWeight: "700",
  },
  meta: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  secondaryButton: {
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryLabel: {
    color: colors.primary,
    fontWeight: "700",
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  edit: {
    color: colors.accent,
    fontWeight: "700",
  },
  delete: {
    color: colors.danger,
    fontWeight: "700",
  },
});
