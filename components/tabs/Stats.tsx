import React, { useState } from "react";
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
  type ViewStyle,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MAX_BAR_WIDTH } from "../../constants/constants";

export interface MonthStats {
  month: string;
  image: ImageSourcePropType;
  workouts: number;
  minutes: number;
  steps: number;
}

type Stat = [label: string, value: number];

interface Story {
  id: string;
  label: string;
  image: ImageSourcePropType;
  stats: Stat[];
}

export interface StatsData {
  today: { minutes: number; steps: number; workouts: number };
  months: MonthStats[];
  minutesThisWeek: number;
  strengthPercent: number;
  cardioPercent: number;
}

interface StatsTabProps {
  data?: StatsData;
  onPressMetric?: (metric: "minutes" | "strength" | "cardio") => void;
}

const COLORS = {
  screenBg: "#050706",
  cardBg: "#0E1410",
  cardBorder: "rgba(255, 255, 255, 0.09)",
  accent: "#B7FF00",
  textPrimary: "#F4F7F2",
  textSecondary: "#A4AEA5",
};

// Sample numbers and placeholder photos. Newest month first.
const sample = (
  month: string,
  workouts: number,
  minutes: number,
  steps: number,
): MonthStats => ({
  month,
  workouts,
  minutes,
  steps,
  image: { uri: `https://picsum.photos/seed/${month}/600/1000` },
});

// The four days before today, newest first, with made-up numbers
const PREVIOUS_DAYS: Story[] = [
  [15, 6200],
  [0, 3100],
  [20, 7400],
  [10, 4800],
].map(([minutes, steps], i) => {
  const date = new Date();
  date.setDate(date.getDate() - (i + 1));
  const label = date.toLocaleDateString("en-US", { weekday: "short" });
  return {
    id: `day-${i}`,
    label,
    image: { uri: `https://picsum.photos/seed/day${i}/600/1000` },
    stats: [
      ["Minutes", minutes],
      ["Steps", steps],
    ],
  };
});

const DEFAULT_DATA: StatsData = {
  today: { minutes: 10, steps: 2450, workouts: 1 },
  months: [
    sample("Dec", 9, 140, 118000),
    sample("Nov", 12, 185, 152000),
    sample("Oct", 11, 170, 147000),
    sample("Sep", 8, 115, 121000),
    sample("Aug", 10, 150, 139000),
    sample("Jul", 7, 95, 108000),
    sample("Jun", 9, 125, 126000),
    sample("May", 6, 80, 99000),
    sample("Apr", 5, 65, 87000),
    sample("Mar", 6, 70, 91000),
    sample("Feb", 3, 35, 64000),
    sample("Jan", 2, 20, 52000),
  ],
  minutesThisWeek: 35,
  strengthPercent: 50,
  cardioPercent: 30,
};

function MetricRow({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.metricCard, pressed && styles.pressed]}
    >
      <Text style={styles.metricText}>{label}</Text>
      <Text style={[styles.metricText, styles.bold]}>{value}</Text>
    </Pressable>
  );
}

export default function Stats({
  data = DEFAULT_DATA,
  onPressMetric,
}: StatsTabProps) {
  const insets = useSafeAreaInsets();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [added, setAdded] = useState<Story[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const [stickers, setStickers] = useState<string[]>(["Steps"]);

  const [typed, setTyped] = useState<Record<string, string>>({});

  const todayStats: Stat[] = (
    [
      ["Steps", data.today.steps],
      ["Minutes", data.today.minutes],
      ["Workouts", data.today.workouts],
    ] as Stat[]
  ).map(([label, value]) => [label, Number(typed[label] ?? value)]);
  const chosen = todayStats.filter(([label]) => stickers.includes(label));

  // Bottom row: yours first, then recent days. Top row: the months.
  const recent = [...added, ...PREVIOUS_DAYS];
  const stories: Story[] = [
    ...recent,
    ...data.months.map((m) => ({
      id: m.month,
      label: m.month,
      image: m.image,
      stats: [
        ["Workouts", m.workouts],
        ["Minutes", m.minutes],
        ["Steps", m.steps],
      ] as Stat[],
    })),
  ];
  const open = openIndex === null ? null : stories[openIndex];

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled) setDraft(result.assets[0].uri);
  };

  const toggleSticker = (label: string) =>
    setStickers((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label],
    );

  const share = () => {
    if (!draft) return;
    setAdded((prev) => [
      {
        id: `mine-${Date.now()}`,
        label: "Today",
        image: { uri: draft },
        stats: chosen,
      },
      ...prev,
    ]);
    setDraft(null);
  };
  const close = () => setOpenIndex(null);

  // Moves to another month, closing after either end
  const step = (by: number) =>
    setOpenIndex((i) => {
      const next = (i ?? 0) + by;
      const sameRow = next < recent.length === (i ?? 0) < recent.length;
      return next >= 0 && next < stories.length && sameRow ? next : null;
    });

  const metric = (key: "minutes" | "strength" | "cardio") =>
    onPressMetric ? () => onPressMetric(key) : undefined;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 20) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 104, // clears FloatingTabBar
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Your Achievements this year!</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          {stories.slice(recent.length).map((item, index) => (
            <Pressable
              key={item.id}
              onPress={() => setOpenIndex(recent.length + index)}
              accessibilityRole="button"
              accessibilityLabel={`View ${item.label} stats`}
              style={({ pressed }) => [styles.story, pressed && styles.pressed]}
            >
              <View style={styles.storyRing}>
                <Image source={item.image} style={styles.storyImage} />
              </View>
              <Text style={styles.storyLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <MetricRow
          label="Minutes this week"
          value={String(data.minutesThisWeek)}
          onPress={metric("minutes")}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          <Pressable
            onPress={pickPhoto}
            accessibilityRole="button"
            accessibilityLabel="Add new data"
            style={({ pressed }) => [styles.story, pressed && styles.pressed]}
          >
            <View style={[styles.storyRing, styles.addRing]}>
              <Text style={styles.addText}>＋</Text>
            </View>
            <Text style={styles.storyLabel}>Add</Text>
          </Pressable>
          {recent.map((item, index) => (
            <Pressable
              key={item.id}
              onPress={() => setOpenIndex(index)}
              accessibilityRole="button"
              accessibilityLabel={`View ${item.label} stats`}
              style={({ pressed }) => [styles.story, pressed && styles.pressed]}
            >
              <View style={styles.storyRing}>
                <Image source={item.image} style={styles.storyImage} />
              </View>
              <Text style={styles.storyLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Text style={styles.workouts}>Workout Video Coverage</Text>
        <MetricRow
          label="Strength"
          value={`${data.strengthPercent}%`}
          onPress={metric("strength")}
        />
        <MetricRow
          label="Cardio"
          value={`${data.cardioPercent}%`}
          onPress={metric("cardio")}
        />
      </ScrollView>
      <Modal
        visible={open !== null}
        animationType="fade"
        onRequestClose={close}
      >
        {open && (
          <ImageBackground
            source={open.image}
            style={styles.viewer}
            resizeMode="cover"
          >
            {/* Left half goes back, right half goes forward */}
            <View style={styles.tapZones}>
              <Pressable
                style={styles.tapZone}
                onPress={() => step(-1)}
                accessibilityLabel="Previous"
              />
              <Pressable
                style={styles.tapZone}
                onPress={() => step(1)}
                accessibilityLabel="Next"
              />
            </View>

            <Pressable
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={[styles.close, { top: Math.max(insets.top, 20) }]}
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>

            <View
              pointerEvents="none"
              style={[styles.panel, { marginBottom: insets.bottom + 20 }]}
            >
              <Text style={styles.panelTitle}>{open.label}</Text>
              {open.stats.map(([label, value]) => (
                <View key={label} style={styles.panelRow}>
                  <Text style={styles.panelLabel}>{label}</Text>
                  <Text style={[styles.metricText, styles.bold]}>
                    {value.toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          </ImageBackground>
        )}
      </Modal>
      <Modal
        visible={draft !== null}
        animationType="slide"
        onRequestClose={() => setDraft(null)}
      >
        {draft && (
          <ImageBackground source={{ uri: draft }} style={styles.viewer}>
            <KeyboardAvoidingView
              style={styles.fill}
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              {/* Live preview of the stickers */}
              <View style={styles.stickerArea}>
                {chosen.map(([label, value]) => (
                  <Text key={label} style={styles.sticker}>
                    {value.toLocaleString()} {label.toLowerCase()}
                  </Text>
                ))}
              </View>

              <View
                style={[styles.panel, { marginBottom: insets.bottom + 20 }]}
              >
                <Text style={styles.panelLabel}>Tap to add stats</Text>
                {chosen.map(([label, value]) => (
                  <View key={label} style={styles.inputRow}>
                    <Text style={styles.panelLabel}>{label}</Text>
                    <TextInput
                      value={typed[label] ?? String(value)}
                      onChangeText={(text) =>
                        setTyped((prev) => ({
                          ...prev,
                          [label]: text.replace(/[^0-9]/g, ""),
                        }))
                      }
                      keyboardType="number-pad"
                      selectTextOnFocus
                      accessibilityLabel={label}
                      style={styles.input}
                    />
                  </View>
                ))}
                <View style={styles.chips}>
                  {todayStats.map(([label]) => (
                    <Pressable
                      key={label}
                      onPress={() => toggleSticker(label)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: stickers.includes(label) }}
                      style={[
                        styles.chip,
                        stickers.includes(label) && styles.chipOn,
                      ]}
                    >
                      <Text
                        style={[
                          styles.metricText,
                          stickers.includes(label) && styles.dark,
                        ]}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Pressable
                  onPress={share}
                  accessibilityRole="button"
                  style={[styles.chip, styles.chipOn]}
                >
                  <Text style={[styles.metricText, styles.bold, styles.dark]}>
                    Add to story
                  </Text>
                </Pressable>
              </View>
            </KeyboardAvoidingView>

            <Pressable
              onPress={() => setDraft(null)}
              accessibilityRole="button"
              accessibilityLabel="Discard"
              style={[styles.close, { top: Math.max(insets.top, 20) }]}
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </ImageBackground>
        )}
      </Modal>
    </View>
  );
}

const cardSurface: ViewStyle = {
  backgroundColor: COLORS.cardBg,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: COLORS.cardBorder,
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.screenBg },
  content: {
    paddingHorizontal: 18,
    gap: 12,
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  row: { gap: 14, paddingVertical: 12 },
  story: { alignItems: "center", gap: 6 },
  storyRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  storyImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.cardBg,
  },
  storyLabel: { color: COLORS.textSecondary, fontSize: 13 },
  metricCard: {
    ...cardSurface,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metricText: { color: COLORS.textPrimary, fontSize: 16 },
  bold: { fontWeight: "700" },
  pressed: { opacity: 0.8 },
  addRing: { borderStyle: "dashed" },
  addText: { color: COLORS.accent, fontSize: 32 },
  stickerArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  sticker: {
    backgroundColor: COLORS.accent,
    color: "#101800",
    fontSize: 26,
    fontWeight: "800",
    paddingHorizontal: 16,
    paddingVertical: 8,
    transform: [{ rotate: "-4deg" }],
  },
  chips: { flexDirection: "row", gap: 8 },
  chip: {
    ...cardSurface,
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 12,
  },
  chipOn: { backgroundColor: COLORS.accent },
  dark: { color: "#101800" },
  fill: { flex: 1 },
  inputRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  input: {
    ...cardSurface,
    color: COLORS.textPrimary,
    fontSize: 16,
    width: 120,
    padding: 10,
    textAlign: "right",
  },
  workouts:{
    color: COLORS.textPrimary
  },
  viewer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: COLORS.screenBg,
    ...Platform.select({
      web: {
        alignSelf: "center",
        width: "100%",
        maxWidth: MAX_BAR_WIDTH,
      } as ViewStyle,
      default: {},
    }),
  },
  tapZones: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: "row",
  },
  tapZone: { flex: 1 },
  close: {
    position: "absolute",
    right: 18,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { color: COLORS.textPrimary, fontSize: 20 },
  panel: {
    ...cardSurface,
    backgroundColor: "rgba(5, 7, 6, 0.82)",
    marginHorizontal: 18,
    padding: 20,
    gap: 10,
  },
  panelTitle: { color: COLORS.accent, fontSize: 28, fontWeight: "800" },
  panelRow: { flexDirection: "row", justifyContent: "space-between" },
  panelLabel: { color: COLORS.textSecondary, fontSize: 16 },
});
