import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { colors, radius, spacing } from "@/constants/theme";
import type { ReminderCategory, ReminderProfile, ReminderSound } from "@/types/models";

const CATEGORIES: ReminderCategory[] = ["prayer", "study", "work"];
const SOUNDS: ReminderSound[] = ["default", "silent"];

type Props = {
  initial?: ReminderProfile | null;
  onSave: (value: {
    category: ReminderCategory;
    title: string;
    enabled: boolean;
    time: string;
    note: string;
    sound: ReminderSound;
  }) => void;
};

export function ReminderEditor({ initial, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ReminderCategory>("prayer");
  const [time, setTime] = useState("05:30");
  const [note, setNote] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [sound, setSound] = useState<ReminderSound>("default");

  useEffect(() => {
    if (initial) {
      setTitle(initial.title);
      setCategory(initial.category);
      setTime(initial.time);
      setNote(initial.note);
      setEnabled(initial.enabled);
      setSound(initial.sound);
    }
  }, [initial]);

  return (
    <View style={styles.wrapper}>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Reminder title"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
      <View style={styles.rowWrap}>
        {CATEGORIES.map((item) => {
          const selected = item === category;
          return (
            <Pressable
              key={item}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => setCategory(item)}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>
      <TextInput
        value={time}
        onChangeText={setTime}
        placeholder="HH:MM"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Optional note"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
      <View style={styles.rowWrap}>
        {SOUNDS.map((item) => {
          const selected = item === sound;
          return (
            <Pressable key={item} style={[styles.chip, selected && styles.chipSelected]} onPress={() => setSound(item)}>
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleText}>Enabled</Text>
        <Switch value={enabled} onValueChange={setEnabled} trackColor={{ true: colors.primarySoft }} />
      </View>
      <Pressable
        style={styles.saveButton}
        onPress={() =>
          onSave({
            category,
            title: title.trim() || `${category[0].toUpperCase()}${category.slice(1)} reminder`,
            enabled,
            time,
            note,
            sound,
          })
        }
      >
        <Text style={styles.saveLabel}>{initial ? "Update reminder" : "Save reminder"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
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
  rowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipLabel: {
    color: colors.text,
    fontWeight: "600",
  },
  chipLabelSelected: {
    color: colors.white,
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleText: {
    color: colors.text,
    fontWeight: "600",
  },
  saveButton: {
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  saveLabel: {
    color: colors.white,
    fontWeight: "700",
  },
});
