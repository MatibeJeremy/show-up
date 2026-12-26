import React, { useCallback, useEffect, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CircleMember,
  CircleTabProps,
  COLORS,
  DEFAULT_DATA,
  MAX_BAR_WIDTH,
} from "../../constants/constants";
import { readHistory } from "../../lib/useStepCounter";
import CrewStories from "../CrewStories";

// Demo numbers for friends who have no `steps` value yet
const SAMPLE_STEPS = [7400, 5200, 3100, 6100, 4300];

const ordinal = (n: number) => {
  const suffix =
    n % 100 >= 11 && n % 100 <= 13
      ? "th"
      : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${suffix}`;
};

export default function Circle({
  data = DEFAULT_DATA,
  onPressInvite,
  onPressMember,
  onPressCheer,
}: CircleTabProps) {
  const insets = useSafeAreaInsets();
  const [mySteps, setMySteps] = useState(0);
  const [burst, setBurst] = useState(0);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [invited, setInvited] = useState<string[]>([]);

  useEffect(() => {
    try {
      setInvited(
        JSON.parse(window.localStorage.getItem("circle-invites") ?? "[]"),
      );
    } catch {
      // No storage here, so start with no invites
    }
  }, []);

  const closeInvite = () => {
    setInviteOpen(false);
    setUsername("");
    setError("");
  };

  const sendInvite = () => {
    const name = username.trim();
    const lower = name.toLowerCase();
    if (!name) return setError("Enter a username.");
    if (lower === "you") return setError("You’re already in the circle.");
    if (
      [...data.members.map((m) => m.name), ...invited].some(
        (n) => n.toLowerCase() === lower,
      )
    ) {
      return setError(`${name} is already in the circle or invited.`);
    }
    const next = [...invited, name];
    setInvited(next);
    try {
      window.localStorage.setItem("circle-invites", JSON.stringify(next));
    } catch {
      // The invite still shows until the app closes
    }
    onPressInvite?.();
    closeInvite();
  };

  // Re-read today's count each time this tab is opened
  useFocusEffect(
    useCallback(() => {
      const day = new Date().toLocaleDateString("en-CA");
      if (typeof window !== "undefined") setMySteps(readHistory()[day] ?? 0);
    }, []),
  );

  // Hide the confetti after one fall
  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setBurst(0), 2100);
    return () => clearTimeout(timer);
  }, [burst]);

  const friends = data.members
    .filter((m) => m.name.toLowerCase() !== "you")
    .map((member, i) => ({
      id: member.id,
      name: member.name,
      steps:
        (member as CircleMember & { steps?: number }).steps ??
        SAMPLE_STEPS[i % SAMPLE_STEPS.length],
      member: member as CircleMember | null,
    }));

  const ranking = [
    ...friends,
    { id: "me", name: "You", steps: mySteps, member: null },
  ].sort((a, b) => b.steps - a.steps);

  const myPlace = ranking.findIndex((r) => r.id === "me");
  const above = ranking[myPlace - 1];
  const top = Math.max(ranking[0].steps, 1);
  const toCheer = [...friends].sort((a, b) => a.steps - b.steps)[0];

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
        <Text style={styles.heading}>Inner-Circle</Text>
        <Text style={styles.subHeading}>
          Invite your close friends to make this more fun!!
        </Text>
        <CrewStories />

        <View style={styles.row}>
          <Pressable
            onPress={() => setInviteOpen(true)}
            accessibilityRole="button"
            style={styles.invitePill}
          >
            <Text style={styles.darkText}>Invite</Text>
          </Pressable>
        </View>

        {/* How you compare */}
        <View style={[styles.card, styles.highlight]}>
          <Text style={styles.title}>
            You’re {ordinal(myPlace + 1)} of {ranking.length}
          </Text>
          <Text style={styles.muted}>
            {above
              ? `${(above.steps - mySteps + 1).toLocaleString()} more steps to pass ${above.name}.`
              : "You’re leading the circle today. Keep going!"}
          </Text>
        </View>

        {ranking.map((entry, index) => (
          <Pressable
            key={entry.id}
            disabled={!onPressMember || !entry.member}
            onPress={() => entry.member && onPressMember?.(entry.member)}
            style={[styles.card, entry.id === "me" && styles.highlight]}
          >
            <View style={styles.row}>
              <Text style={styles.name}>
                {index + 1}. {entry.name}
              </Text>
              <Text style={styles.name}>
                {entry.steps.toLocaleString()} steps
              </Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${(entry.steps / top) * 100}%` },
                ]}
              />
            </View>
          </Pressable>
        ))}

        {invited.map((name) => (
          <View key={name} style={[styles.card, styles.row]}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.muted}>Invite pending</Text>
          </View>
        ))}

        {toCheer && (
          <Pressable
            onPress={() => {
              setBurst((n) => n + 1);
              onPressCheer?.(toCheer.member!);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.darkText}>Cheer on {toCheer.name} 🎉</Text>
          </Pressable>
        )}
      </ScrollView>

      <Modal
        visible={inviteOpen}
        transparent
        animationType="fade"
        onRequestClose={closeInvite}
      >
        <View style={styles.backdrop}>
          <View style={[styles.card, styles.dialog]}>
            <Text style={styles.name}>Invite a friend</Text>
            <TextInput
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                setError("");
              }}
              onSubmitEditing={sendInvite}
              placeholder="Their username"
              placeholderTextColor={COLORS.textSecondary}
              autoCapitalize="words"
              autoCorrect={false}
              autoFocus
              maxLength={30}
              accessibilityLabel="Username"
              style={styles.input}
            />
            {error ? <Text style={styles.muted}>{error}</Text> : null}
            <Pressable
              onPress={sendInvite}
              accessibilityRole="button"
              style={styles.cta}
            >
              <Text style={styles.darkText}>Send invite</Text>
            </Pressable>
            <Pressable onPress={closeInvite} accessibilityRole="button">
              <Text style={[styles.muted, styles.center]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {burst > 0 && (
        <View style={styles.overlay} pointerEvents="none">
          <Image
            key={burst}
            source={require("../../assets/confetti.gif")}
            style={styles.confetti}
            resizeMode="cover"
          />
        </View>
      )}
    </View>
  );
}

const cardSurface: ViewStyle = {
  backgroundColor: COLORS.cardBg,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: COLORS.cardBorder,
  ...Platform.select({
    web: {
      backgroundImage: `linear-gradient(180deg, ${COLORS.cardBg} 0%, ${COLORS.cardBgEnd} 100%)`,
    } as ViewStyle,
    default: {},
  }),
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
  heading: { color: COLORS.textPrimary, fontSize: 25, fontWeight: "700" },
  subHeading: { color: COLORS.textPrimary, fontSize: 15, fontWeight: "200" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  muted: { color: COLORS.textSecondary, fontSize: 15 },
  invitePill: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
  },
  darkText: { color: COLORS.accentText, fontSize: 16, fontWeight: "700" },
  card: { ...cardSurface, paddingHorizontal: 20, paddingVertical: 18, gap: 10 },
  highlight: { borderColor: COLORS.accent },
  title: { color: COLORS.textPrimary, fontSize: 28, fontWeight: "700" },
  name: { color: COLORS.textPrimary, fontSize: 16, fontWeight: "600" },
  track: { height: 6, borderRadius: 3, backgroundColor: COLORS.cardBorder },
  fill: { height: 6, borderRadius: 3, backgroundColor: COLORS.accent },
  cta: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
  },
  pressed: { opacity: 0.85 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  dialog: { width: "100%", maxWidth: 360, gap: 14 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  center: { textAlign: "center" },
  overlay: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  confetti: { width: "100%", height: "100%" },
});
