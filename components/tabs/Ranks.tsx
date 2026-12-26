import React, { useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { MAX_BAR_WIDTH } from "../../constants/constants";

const ROUTES = [
  "M8 56 C18 30 30 62 40 36 S58 12 66 18",
  "M12 20 C40 4 70 26 58 46 S22 68 14 48 S10 28 12 20",
  "M10 60 L26 44 L22 28 L44 24 L50 40 L66 14",
];

// Demo posts: made-up people and numbers
const POSTS = [
  {
    id: "1",
    name: "Amina W.",
    color: "#B7FF00",
    meta: "Milimani · 25 min ago",
    title: "Morning walk ☀️",
    steps: 6200,
    km: 4.6,
    minutes: 48,
    likes: 12,
    bio: "Walking to my first 5K.",
    streak: 4,
    week: 31500,
    loves: "Early mornings",
  },
  {
    id: "2",
    name: "Brian K.",
    color: "#00D1FF",
    meta: "Section 58 · 2 h ago",
    title: "Boxing Day shake-off",
    steps: 9400,
    km: 7.1,
    minutes: 75,
    likes: 31,
    bio: "Never misses a weekend walk.",
    streak: 9,
    week: 48200,
    loves: "Long walks",
    photo: "https://picsum.photos/seed/walk/200",
  },
  {
    id: "3",
    name: "Cynthia M.",
    color: "#FF4FD8",
    meta: "Lanet · 5 h ago",
    title: "Evening loop",
    steps: 4100,
    km: 3.0,
    minutes: 34,
    likes: 8,
    bio: "Getting back into it, one loop at a time.",
    streak: 2,
    week: 19800,
    loves: "Evening loops",
  },
  {
    id: "4",
    name: "David O.",
    color: "#FFC800",
    meta: "Naka · Yesterday",
    title: "Hill repeats 🔥",
    steps: 11800,
    km: 8.9,
    minutes: 92,
    likes: 44,
    bio: "Training for a half marathon.",
    streak: 15,
    week: 61300,
    loves: "Hills",
  },
  {
    id: "5",
    name: "Esther N.",
    color: "#B794FF",
    meta: "Free Area · Yesterday",
    title: "Walk to the market",
    steps: 3500,
    km: 2.5,
    minutes: 30,
    likes: 6,
    bio: "Steps count, even to the market.",
    streak: 6,
    week: 24700,
    loves: "Daily errands",
    photo: "https://picsum.photos/seed/market/200",
  },
];

export default function Ranks() {
  const stored =
    typeof window !== "undefined"
      ? window.localStorage?.getItem("showup.profile")
      : null;
  const location: string = stored ? (JSON.parse(stored).location ?? "") : "";
  const insets = useSafeAreaInsets();
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const open = openIndex === null ? null : POSTS[openIndex];
  const close = () => setOpenIndex(null);
  // Moves to the next person, closing after either end
  const step = (by: number) =>
    setOpenIndex((i) => {
      const next = (i ?? 0) + by;
      return next >= 0 && next < POSTS.length ? next : null;
    });
  const toggleLike = (id: string) =>
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));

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
        <View style={styles.location}>
          <Svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#B7FF00"
            strokeWidth={2}
          >
            <Path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
            <Circle cx={12} cy={10} r={2.5} />
          </Svg>
          <Text style={styles.heading}>
            Moving in {location || "your area"}
          </Text>
        </View>

        {POSTS.map((post, index) => {
          const isLiked = Boolean(liked[post.id]);
          return (
            <Pressable
              key={post.id}
              onPress={() => setOpenIndex(index)}
              accessibilityLabel={`View ${post.name}’s activity`}
              style={styles.card}
            >
              <View style={styles.main}>
                <View style={styles.header}>
                  <View style={[styles.avatar, { borderColor: post.color }]}>
                    <Text style={[styles.initial, { color: post.color }]}>
                      {post.name[0]}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.name}>{post.name}</Text>
                    <Text style={styles.muted}>{post.meta}</Text>
                  </View>
                </View>

                <Text style={styles.name}>{post.title}</Text>
                <Text style={styles.muted}>
                  <Text style={styles.value}>
                    {post.steps.toLocaleString()}
                  </Text>{" "}
                  steps · {post.km.toFixed(1)} km · {post.minutes} min
                </Text>

                <Pressable
                  onPress={() => toggleLike(post.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Like ${post.name}’s activity`}
                  accessibilityState={{ selected: isLiked }}
                  hitSlop={10}
                  style={styles.like}
                >
                  <Text style={[styles.heart, isLiked && styles.liked]}>
                    {isLiked ? "♥" : "♡"}
                  </Text>
                  <Text style={styles.muted}>
                    {post.likes + (isLiked ? 1 : 0)}
                  </Text>
                </Pressable>
              </View>

              {post.photo ? (
                <Image source={{ uri: post.photo }} style={styles.thumb} />
              ) : (
                <View style={styles.thumb}>
                  <Svg width={76} height={76} viewBox="0 0 76 76">
                    <Path
                      d={ROUTES[index % ROUTES.length]}
                      fill="none"
                      stroke={post.color}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                    {/* Start of the route */}
                    <Circle
                      cx={Number(
                        ROUTES[index % ROUTES.length].split(" ")[0].slice(1),
                      )}
                      cy={Number(ROUTES[index % ROUTES.length].split(" ")[1])}
                      r={4}
                      fill="#F4F7F2"
                    />
                  </Svg>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <Modal
        visible={open !== null}
        animationType="fade"
        onRequestClose={close}
      >
        {open && (
          <View style={styles.viewer}>
            {open.photo ? (
              <Image
                source={{ uri: open.photo.replace(/200$/, "600/1000") }}
                style={styles.full}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.full}>
                <Svg width="100%" height="60%" viewBox="0 0 76 76">
                  <Path
                    d={ROUTES[openIndex! % ROUTES.length]}
                    fill="none"
                    stroke={open.color}
                    strokeWidth={1.5}
                    strokeLinecap="round"
                  />
                </Svg>
              </View>
            )}

            {/* Left half goes back, right half goes forward */}
            <View style={[styles.full, styles.zones]}>
              <Pressable
                style={styles.zone}
                onPress={() => step(-1)}
                accessibilityLabel="Previous"
              />
              <Pressable
                style={styles.zone}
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
              <Text style={styles.heading}>✕</Text>
            </Pressable>

            <View style={[styles.panel, { marginBottom: insets.bottom + 20 }]}>
              <View style={styles.header}>
                <View style={[styles.avatar, { borderColor: open.color }]}>
                  <Text style={[styles.initial, { color: open.color }]}>
                    {open.name[0]}
                  </Text>
                </View>
                <View>
                  <Text style={styles.heading}>{open.name}</Text>
                  <Text style={styles.muted}>{open.meta}</Text>
                </View>
              </View>
              <Text style={styles.name}>{open.bio}</Text>

              {[
                ["Activity", open.title],
                ["Steps", open.steps.toLocaleString()],
                ["Distance", `${open.km.toFixed(1)} km`],
                ["Time", `${open.minutes} min`],
                ["This week", `${open.week.toLocaleString()} steps`],
                ["Streak", `${open.streak} days 🔥`],
                ["Favourite", open.loves],
              ].map(([label, value]) => (
                <View key={label} style={styles.detail}>
                  <Text style={styles.muted}>{label}</Text>
                  <Text style={styles.value}>{value}</Text>
                </View>
              ))}

              <Pressable
                onPress={() => toggleLike(open.id)}
                accessibilityRole="button"
                style={styles.like}
              >
                <Text style={[styles.heart, liked[open.id] && styles.liked]}>
                  {liked[open.id] ? "♥" : "♡"}
                </Text>
                <Text style={styles.muted}>
                  {open.likes + (liked[open.id] ? 1 : 0)}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050706" },
  viewer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "#050706",
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
  },
  full: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  zones: { flexDirection: "row" },
  zone: { flex: 1 },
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
  panel: {
    marginHorizontal: 18,
    padding: 18,
    gap: 8,
    borderRadius: 16,
    backgroundColor: "rgba(5,7,6,0.85)",
  },
  detail: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  content: {
    paddingHorizontal: 18,
    gap: 10,
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
  },
  heading: { color: "#F4F7F2", fontSize: 20, fontWeight: "700" },
  location: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: 4,
  },
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    backgroundColor: "#0E1410",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
  },
  main: { flex: 1, gap: 6 },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: { fontSize: 14, fontWeight: "700" },
  name: { color: "#F4F7F2", fontSize: 14, fontWeight: "600" },
  muted: { color: "#A4AEA5", fontSize: 12 },
  value: { color: "#F4F7F2", fontSize: 14, fontWeight: "700" },
  like: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  heart: { color: "#F4F7F2", fontSize: 20 },
  liked: { color: "#FF4FD8" },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: "#151F16",
    alignSelf: "center",
  },
});
