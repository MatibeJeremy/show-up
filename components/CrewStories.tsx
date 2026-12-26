import React, { useEffect, useState } from "react";
import {
  Image,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export interface CrewStory {
  id: string;
  name: string;
  image: string;
  steps: number;
  postedAt: number; // milliseconds, e.g. Date.now()
}

// Demo stories: made-up numbers and placeholder photos
const sample = (
  name: string,
  minutesAgo: number,
  steps: number,
): CrewStory => ({
  id: name,
  name,
  steps,
  postedAt: Date.now() - minutesAgo * 60_000,
  image: `https://picsum.photos/seed/${name}/600/1000`,
});
const SAMPLE_STORIES = [
  sample("Amina", 12, 7400),
  sample("Brian", 48, 5200),
  sample("Cynthia", 185, 3100),
  sample("David", 540, 6100),
];

function timeAgo(postedAt: number, now: number) {
  const minutes = Math.floor((now - postedAt) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ago`;
}

export default function CrewStories({
  stories = SAMPLE_STORIES,
}: {
  stories?: CrewStory[];
}) {
  const [now, setNow] = useState(Date.now);
  const [open, setOpen] = useState<CrewStory | null>(null);

  // Keeps the "ago" labels current
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // Stories last 24 hours, newest first
  const live = stories
    .filter((s) => now - s.postedAt < 24 * 60 * 60_000)
    .sort((a, b) => b.postedAt - a.postedAt);

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {live.map((story) => (
          <Pressable
            key={story.id}
            onPress={() => setOpen(story)}
            accessibilityRole="button"
            accessibilityLabel={`View ${story.name}’s story`}
            style={styles.story}
          >
            <View style={styles.ring}>
              <Image source={{ uri: story.image }} style={styles.avatar} />
            </View>
            <Text style={styles.name}>{story.name}</Text>
            <Text style={styles.time}>{timeAgo(story.postedAt, now)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Modal
        visible={open !== null}
        animationType="fade"
        onRequestClose={() => setOpen(null)}
      >
        {open && (
          <ImageBackground source={{ uri: open.image }} style={styles.viewer}>
            <Pressable
              onPress={() => setOpen(null)}
              accessibilityRole="button"
              accessibilityLabel="Close story"
              style={styles.viewerBody}
            >
              <View style={styles.panel}>
                <Text style={styles.title}>{open.name}</Text>
                <Text style={styles.name}>
                  {open.steps.toLocaleString()} steps
                </Text>
                <Text style={styles.time}>
                  {timeAgo(open.postedAt, now)} · Tap to close
                </Text>
              </View>
            </Pressable>
          </ImageBackground>
        )}
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { gap: 14, paddingVertical: 8 },
  story: { alignItems: "center", gap: 3 },
  ring: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: "#B7FF00",
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#0E1410",
  },
  name: { color: "#F4F7F2", fontSize: 13, fontWeight: "600" },
  time: { color: "#A4AEA5", fontSize: 11 },
  viewer: { flex: 1, backgroundColor: "#050706" },
  viewerBody: { flex: 1, justifyContent: "flex-end", padding: 18 },
  panel: {
    backgroundColor: "rgba(5,7,6,0.82)",
    borderRadius: 16,
    padding: 20,
    gap: 6,
  },
  title: { color: "#B7FF00", fontSize: 28, fontWeight: "800" },
});
