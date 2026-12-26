import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const STORAGE_KEY = "step-target";

/** The saved daily target, or the fallback until one is set. */
export function useStepTarget(fallback: number) {
  const [target, setTarget] = useState(fallback);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(STORAGE_KEY));
      if (saved > 0) setTarget(saved);
    } catch {
      // Storage is unavailable, so keep the fallback
    }
  }, []);

  const saveTarget = (next: number) => {
    setTarget(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // The target will last until the app closes
    }
  };

  return [target, saveTarget] as const;
}

export default function StepTargetEditor({
  target,
  onSave,
}: {
  target: number;
  onSave: (next: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const value = Number(draft);
  const valid = value >= 100 && value <= 100000;

  const save = () => {
    if (!valid) return;
    onSave(value);
    setDraft(null);
  };

  if (draft === null) {
    return (
      <Pressable
        onPress={() => setDraft(String(target))}
        accessibilityRole="button"
      >
        <Text style={styles.link}>Change daily target</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <TextInput
          value={draft}
          onChangeText={(text) => setDraft(text.replace(/[^0-9]/g, ""))}
          onSubmitEditing={save}
          keyboardType="number-pad"
          autoFocus
          selectTextOnFocus
          accessibilityLabel="Daily step target"
          style={styles.input}
        />
        <Pressable
          onPress={save}
          disabled={!valid}
          accessibilityRole="button"
          style={[styles.save, !valid && styles.disabled]}
        >
          <Text style={styles.saveText}>Save</Text>
        </Pressable>
        <Pressable onPress={() => setDraft(null)} accessibilityRole="button">
          <Text style={styles.link}>Cancel</Text>
        </Pressable>
      </View>
      {!valid && <Text style={styles.hint}>Enter 100 to 100,000 steps.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, alignItems: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  link: {
    color: "#B7FF00",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  hint: { color: "#A4AEA5", fontSize: 13 },
  input: {
    width: 130,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    borderRadius: 12,
    padding: 10,
    fontSize: 16,
    color: "#F4F7F2",
    textAlign: "center",
  },
  save: {
    backgroundColor: "#B7FF00",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  saveText: { color: "#101800", fontWeight: "700" },
  disabled: { opacity: 0.4 },
});
