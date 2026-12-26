import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Ellipse, Line, Path } from "react-native-svg";
import { MAX_BAR_WIDTH } from "../constants/constants";
import { useProfile } from "../lib/profile";
import CountrySelect from "../components/CountrySelect";

const COLORS = {
  screenBg: "#050706",
  topGlow: "#101A10",
  cardBg: "#0E1410",
  cardBgEnd: "#151F16",
  cardBorder: "rgba(255, 255, 255, 0.09)",
  accent: "#B7FF00",
  accentText: "#101800",
  textPrimary: "#F4F7F2",
  textSecondary: "#A4AEA5",
};

function RunnersSplashVisual() {
  return (
    <View style={styles.splashCard}>
      <View style={styles.brandRow}>
        <View style={styles.brandDot} />
        <Text style={styles.brandText}>SHOWUP</Text>
      </View>

      <Svg width={290} height={128} viewBox="0 0 290 128" fill="none">
        <Line
          x1={14}
          y1={110}
          x2={276}
          y2={110}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Beginner runner (left) */}
        <Circle cx={82} cy={40} r={9.5} fill="#A4AEA5" />
        <Ellipse cx={82} cy={67} rx={13} ry={17} fill="#A4AEA5" />
        <Path
          d="M76 82 L64 104 M89 82 L99 102 M70 59 L56 71 M94 60 L108 72"
          stroke="#A4AEA5"
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pace dashes */}
        <Line
          x1={122}
          y1={66}
          x2={162}
          y2={66}
          stroke="#B7FF00"
          strokeWidth={2}
          strokeDasharray="5 6"
          strokeLinecap="round"
        />

        {/* Athlete pacing alongside (right) */}
        <Circle cx={206} cy={32} r={9.5} fill="#B7FF00" />
        <Path
          d="M206 43 L199 72 L180 103 M199 72 L223 99 M203 51 L182 60 M209 52 L229 64"
          stroke="#B7FF00"
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      <Text style={styles.splashCaption}>
        Athlete pace or first jog — same road, zero judgment.
      </Text>
    </View>
  );
}

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useProfile();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    const cleanName = name.trim();
    const numAge = Number(age);

    if (!cleanName || !Number.isFinite(numAge) || !location) {
      setError("Enter your display name, and location all correctly.");
      return;
    }
    if (numAge < 10 || numAge > 110) {
      setError("Enter a valid age and location.");
      return;
    }

    setError("");
    setSaving(true);
    await saveProfile({
      name: cleanName,
      age: Math.round(numAge),
      location: location.trim(),
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.topGlow} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 20) + 12,
            paddingBottom: Math.max(insets.bottom, 24) + 28,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <RunnersSplashVisual />

        <View style={styles.formCard}>
          <Text style={styles.heading}>Set up your board</Text>
          <Text style={styles.subtitle}>
            Your stats, circle, and leaderboard start empty.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Display name"
            placeholderTextColor={COLORS.textSecondary}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.compactInput, styles.ageInput]}
              placeholder="Age"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
              value={age}
              onChangeText={setAge}
            />
            <CountrySelect
              value={location}
              onChange={setLocation}
              style={styles.weightInput}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={onSubmit}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? "Starting..." : "Enter empty board"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const cardSurface: ViewStyle = {
  backgroundColor: COLORS.cardBg,
  borderRadius: 20,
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
  screen: { flex: 1, backgroundColor: COLORS.screenBg, overflow: "hidden" },
  topGlow: {
    position: "absolute",
    top: -120,
    left: "50%",
    width: 440,
    height: 260,
    marginLeft: -220,
    borderRadius: 220,
    backgroundColor: COLORS.topGlow,
    opacity: 0.9,
  },
  content: {
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 18,
    gap: 16,
  },
  splashCard: {
    ...cardSurface,
    padding: 20,
    alignItems: "center",
    gap: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
  },
  brandDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
  },
  brandText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  splashCaption: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
  },
  formCard: {
    ...cardSurface,
    padding: 20,
    gap: 12,
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    alignItems: "center",
  },
  compactInput: {
    minWidth: 0,
    flexBasis: 0,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
  },
  ageInput: {
    flex: 0.85,
  },
  weightInput: {
    flex: 1.15,
  },
  input: {
    backgroundColor: "#050706",
    borderColor: COLORS.cardBorder,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  error: { color: COLORS.accent, fontSize: 13 },
  button: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { color: COLORS.accentText, fontSize: 16, fontWeight: "700" },
  buttonPressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
});
