import React, { useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MAX_BAR_WIDTH } from "../../constants/constants";

const LEVELS = [
  { name: "Beginner", plan: "2 rounds · 8–10 reps · rest 60 s" },
  { name: "Intermediate", plan: "3 rounds · 10–15 reps · rest 45 s" },
  { name: "Expert", plan: "4 rounds · 15–20 reps · rest 30 s" },
] as const;

// Exercises are listed Beginner, Intermediate, Expert
const ROUTINES = [
  {
    id: "chest",
    title: "Chest day",
    icon: "💪",
    moves: [
      "Wall push-ups, knee push-ups",
      "Push-ups, incline push-ups, wide push-ups",
      "Decline push-ups, archer push-ups, clap push-ups",
    ],
  },
  {
    id: "legs",
    title: "Leg day",
    icon: "🦵",
    moves: [
      "Sit-to-stands, glute bridges",
      "Squats, lunges, calf raises",
      "Jump squats, Bulgarian split squats, pistol squat practice",
    ],
  },
  {
    id: "back",
    title: "Back day",
    icon: "🏋️",
    moves: [
      "Bird dogs, supermans",
      "Reverse snow angels, table rows",
      "Pull-ups, inverted rows, superman pulls",
    ],
  },
  {
    id: "core",
    title: "Core day",
    icon: "🔥",
    moves: [
      "Dead bugs, knee plank",
      "Plank, leg raises, bicycle crunches",
      "V-ups, hollow hold, mountain climbers",
    ],
  },
  {
    id: "cardio",
    title: "Cardio day",
    icon: "🏃",
    moves: [
      "March on the spot, step jacks",
      "Jumping jacks, high knees",
      "Burpees, jump lunges, sprints",
    ],
  },
];

// Paste a YouTube link for each, e.g. "chest-Beginner": "https://youtu.be/..."
const VIDEOS: Record<string, string> = {};

const youTubeId = (link = "") =>
  link.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1];

export default function Workouts() {
  const insets = useSafeAreaInsets();
  const [routineId, setRoutineId] = useState<string | null>(null);
  const [level, setLevel] = useState<number | null>(null);

  const routine = ROUTINES.find((r) => r.id === routineId);
  const chosen = level === null ? null : LEVELS[level];
  const videoId =
    routine && chosen
      ? youTubeId(VIDEOS[`${routine.id}-${chosen.name}`])
      : undefined;

  const back = () => (level === null ? setRoutineId(null) : setLevel(null));

  const openYouTube = () => {
    if (!routine || !chosen) return;
    const url = videoId
      ? `https://www.youtube.com/watch?v=${videoId}`
      : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${chosen.name} ${routine.title} workout`)}`;
    Linking.openURL(url);
  };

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
      >
        {routine && (
          <Pressable onPress={back} accessibilityRole="button" hitSlop={10}>
            <Text style={styles.link}>‹ Back</Text>
          </Pressable>
        )}
        <Text style={styles.heading}>
          {routine
            ? `${routine.title}${chosen ? ` · ${chosen.name}` : ""}`
            : "Workouts"}
        </Text>

        {!routine &&
          ROUTINES.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setRoutineId(item.id)}
              accessibilityRole="button"
              style={[styles.card, styles.row]}
            >
              <Text style={styles.title}>
                {item.icon} {item.title}
              </Text>
              <Text style={styles.link}>›</Text>
            </Pressable>
          ))}

        {routine &&
          !chosen &&
          LEVELS.map((item, index) => (
            <Pressable
              key={item.name}
              onPress={() => setLevel(index)}
              accessibilityRole="button"
              style={styles.card}
            >
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.muted}>{routine.moves[index]}</Text>
            </Pressable>
          ))}

        {routine && chosen && (
          <>
            {videoId && Platform.OS === "web" ? (
              <View style={styles.video}>
                {React.createElement("iframe", {
                  src: `https://www.youtube.com/embed/${videoId}?playsinline=1`,
                  title: `${routine.title} video`,
                  allow:
                    "autoplay; encrypted-media; picture-in-picture; fullscreen",
                  allowFullScreen: true,
                  style: { width: "100%", height: "100%", border: 0 },
                })}
              </View>
            ) : (
              <Pressable
                onPress={openYouTube}
                accessibilityRole="button"
                style={styles.button}
              >
                <Text style={styles.buttonText}>
                  ▶ {videoId ? "Watch" : "Find a video"} on YouTube
                </Text>
              </Pressable>
            )}
            <View style={styles.card}>
              <Text style={styles.title}>{chosen.plan}</Text>
              {routine.moves[level!].split(", ").map((move) => (
                <Text key={move} style={styles.muted}>
                  • {move}
                </Text>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050706" },
  content: {
    paddingHorizontal: 18,
    gap: 12,
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
  },
  heading: { color: "#F4F7F2", fontSize: 24, fontWeight: "700" },
  card: {
    backgroundColor: "#0E1410",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    padding: 20,
    gap: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { color: "#F4F7F2", fontSize: 17, fontWeight: "600" },
  muted: { color: "#A4AEA5", fontSize: 14, lineHeight: 20 },
  link: { color: "#B7FF00", fontSize: 18 },
  video: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 16,
    overflow: "hidden",
  },
  button: {
    backgroundColor: "#B7FF00",
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
  },
  buttonText: { color: "#101800", fontSize: 16, fontWeight: "700" },
});
