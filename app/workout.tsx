import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line, Rect } from "react-native-svg";
import { MAX_BAR_WIDTH } from "../constants/constants";
import { useStepCounter } from "../lib/useStepCounter";
import StepTargetEditor, { useStepTarget } from "../components/StepTarget";

export interface BeginnerExercise {
  id: string;
  title: string;
  durationMinutes: number;
  completed?: boolean;
}

export interface WorkoutScreenData {
  heading: string;
  currentSteps: number;
  targetSteps: number;
  beginnerSessionTitle: string;
  beginnerMinutes: number;
  exercises: BeginnerExercise[];
}

interface WorkoutScreenProps {
  data?: WorkoutScreenData;
  onStartWorkout?: () => void;
  onStartBeginnerSession?: (exercises: BeginnerExercise[]) => void;
  onSkipToday?: () => void;
  onToggleExercise?: (exerciseId: string, nextCompleted: boolean) => void;
}

const COLORS = {
  screenBg: "#050706",
  topGlow: "#101A10",
  cardBg: "#0E1410",
  cardBgEnd: "#151F16",
  cardBorder: "rgba(255, 255, 255, 0.09)",
  ringTrack: "#1A201B",
  accent: "#B7FF00",
  accentText: "#101800",
  iconBadgeBg: "#24310B",
  checkboxBg: "#1A1E24",
  checkboxBorder: "#565D68",
  textPrimary: "#F4F7F2",
  textSecondary: "#A4AEA5",
};

const DEFAULT_DATA: WorkoutScreenData = {
  heading: "Take one more step today!",
  currentSteps: 2450,
  targetSteps: 0,
  beginnerSessionTitle: "Beginner session",
  beginnerMinutes: 10,
  exercises: [
    { id: "march", title: "March on the spot", durationMinutes: 3 },
    { id: "wall-pushups", title: "Wall push-ups", durationMinutes: 3 },
    { id: "sit-to-stands", title: "Sit-to-stands", durationMinutes: 4 },
  ],
};

const RING_SIZE = 228;
const RING_STROKE = 14;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function MiniDumbbellIcon({ color = COLORS.accent }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 28 28" fill="none">
      <Line
        x1={8}
        y1={14}
        x2={20}
        y2={14}
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <Rect x={6.2} y={9.5} width={2.8} height={9} rx={1.4} fill={color} />
      <Rect x={19.0} y={9.5} width={2.8} height={9} rx={1.4} fill={color} />
      <Rect x={3} y={11.2} width={2.2} height={5.6} rx={1.1} fill={color} />
      <Rect x={22.8} y={11.2} width={2.2} height={5.6} rx={1.1} fill={color} />
    </Svg>
  );
}

function ProgressRing({ steps, target }: { steps: number; target: number }) {
  const ratio = target > 0 ? Math.min(Math.max(steps / target, 0), 1) : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - ratio);

  return (
    <View style={styles.ringWrap}>
      <Svg
        width={RING_SIZE}
        height={RING_SIZE}
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
      >
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          stroke={COLORS.ringTrack}
          strokeWidth={RING_STROKE}
          fill="none"
        />
        {/* Hidden at 0, otherwise the round cap leaves a dot */}
        {ratio > 0 && (
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={COLORS.accent}
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            fill="none"
          />
        )}
      </Svg>

      <View style={styles.ringCenter} pointerEvents="none">
        <Text style={styles.ringValue}>{steps.toLocaleString()}</Text>
        <Text style={styles.ringCaption}>
          of {target.toLocaleString()} steps today
        </Text>
      </View>
    </View>
  );
}

export default function c({
  data = DEFAULT_DATA,
  onStartWorkout,
  onStartBeginnerSession,
  onSkipToday,
  onToggleExercise,
}: WorkoutScreenProps) {
  const insets = useSafeAreaInsets();
  const [showSession, setShowSession] = useState(false);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const { steps, tracking, error, start, stop } = useStepCounter();
  const exercisesWithState = data.exercises.map((item) => ({
    ...item,
    completed: completedMap[item.id] ?? Boolean(item.completed),
  }));
  const [target, saveTarget] = useStepTarget(data.targetSteps);

  const handleToggle = (item: BeginnerExercise) => {
    const next = !item.completed;
    setCompletedMap((prev) => ({ ...prev, [item.id]: next }));
    onToggleExercise?.(item.id, next);
  };

  const handleToggleSession = () => {
    if (!showSession) {
      onStartBeginnerSession?.(exercisesWithState);
    }
    setShowSession(!showSession);
  };

  return (
    <View style={styles.root}>
      <View style={styles.topGlow} pointerEvents="none" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 20) + 8,
            paddingBottom: Math.max(insets.bottom, 24) + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>{data.heading}</Text>

        <ProgressRing steps={steps} target={target} />
        <StepTargetEditor target={target} onSave={saveTarget} />

        <Pressable
          onPress={tracking ? stop : start}
          accessibilityRole="button"
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryButtonText}>
            {tracking ? "Pause step counting" : "Start counting steps"}
          </Text>
        </Pressable>
        {error ? <Text style={styles.ringCaption}>{error}</Text> : null}
        <View style={styles.actionsStack}>
          {/* <Pressable
            onPress={onStartWorkout}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>Start workout</Text>
          </Pressable> */}

          <Pressable
            onPress={handleToggleSession}
            accessibilityRole="button"
            accessibilityState={{ expanded: showSession }}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>
              {showSession
                ? "Hide beginner session"
                : `Start a ${data.beginnerMinutes}-minute beginner session`}
            </Text>
          </Pressable>

          {/* <Pressable
            onPress={onSkipToday}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Not today</Text>
          </Pressable> */}
        </View>

        {showSession && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{data.beginnerSessionTitle}</Text>

            <View style={styles.exerciseList}>
              {exercisesWithState.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleToggle(item)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.completed }}
                  style={({ pressed }) => [
                    styles.exerciseCard,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View style={styles.exerciseLeft}>
                    <View style={styles.iconBadge}>
                      <MiniDumbbellIcon />
                    </View>
                    <View style={styles.exerciseTextWrap}>
                      <Text
                        style={[
                          styles.exerciseTitle,
                          item.completed && styles.exerciseTitleDone,
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text style={styles.exerciseDuration}>
                        {item.durationMinutes} min
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.checkbox,
                      item.completed && styles.checkboxChecked,
                    ]}
                  >
                    {item.completed ? (
                      <Text style={styles.checkmark}>✓</Text>
                    ) : null}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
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
  root: { flex: 1, backgroundColor: COLORS.screenBg },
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
    ...Platform.select({
      web: { filter: "blur(72px)" } as ViewStyle,
      default: {},
    }),
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
    width: "100%",
  },
  content: {
    paddingHorizontal: 18,
    gap: 20,
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
    width: "100%",
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    alignSelf: "center",
    letterSpacing: -0.4,
  },
  ringWrap: {
    alignSelf: "center",
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 4,
  },
  ringCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  ringValue: {
    color: COLORS.textPrimary,
    fontSize: 44,
    fontWeight: "700",
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
  },
  ringCaption: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  actionsStack: { gap: 12 },
  primaryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: COLORS.accentText,
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    ...cardSurface,
    borderRadius: 14,
    paddingVertical: 17,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  section: { gap: 14, marginTop: 6 },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  exerciseList: { gap: 12 },
  exerciseCard: {
    ...cardSurface,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  exerciseLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.iconBadgeBg,
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseTextWrap: { gap: 3, flex: 1 },
  exerciseTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  exerciseTitleDone: {
    color: COLORS.textSecondary,
    textDecorationLine: "line-through",
  },
  exerciseDuration: { color: COLORS.textSecondary, fontSize: 14 },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: COLORS.checkboxBg,
    borderWidth: 1.5,
    borderColor: COLORS.checkboxBorder,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  checkmark: {
    color: COLORS.accentText,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 16,
  },
  buttonPressed: { transform: [{ scale: 0.985 }], opacity: 0.92 },
  cardPressed: { opacity: 0.85 },
});
