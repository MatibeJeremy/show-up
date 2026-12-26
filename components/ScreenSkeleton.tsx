import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Text,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { MAX_BAR_WIDTH } from "../constants/constants";

/** True for a short moment after the route changes. */
export function useRouteLoading(pathname: string, durationMs = 350) {
  const [settledPath, setSettledPath] = useState(pathname);

  useEffect(() => {
    const timer = setTimeout(() => setSettledPath(pathname), durationMs);
    return () => clearTimeout(timer);
  }, [pathname, durationMs]);

  // Compared during render, so the new page doesn't flash first
  return pathname !== settledPath;
}

const ACCENT = "#B7FF00";
const LINES = [
  "Warming up… 🔥",
  "Loading your glow up ✨",
  "Main character energy incoming 💪",
  "Locking in… 🔒",
];
const useNativeDriver = Platform.OS !== "web";

/** Runs a 0 to 1 loop, unless the user has asked for reduced motion. */
function useLoop(duration: number) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;
    const loop = Animated.loop(
      Animated.timing(value, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver,
      }),
    );
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (active && !reduced) loop.start();
    });
    return () => {
      active = false;
      loop.stop();
    };
  }, [value, duration]);

  return value;
}

function Block({
  height,
  shimmer,
  tint = "#141B15",
}: {
  height: number;
  shimmer: Animated.Value;
  tint?: string;
}) {
  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-120, MAX_BAR_WIDTH + 120],
  });

  return (
    <View style={[styles.block, { height, backgroundColor: tint }]}>
      <Animated.View
        style={[
          styles.shine,
          { transform: [{ translateX }, { skewX: "-20deg" }] },
        ]}
      />
    </View>
  );
}

export default function ScreenSkeleton() {
  const insets = useSafeAreaInsets();
  const spin = useLoop(1100);
  const shimmer = useLoop(1300);
  const beat = useLoop(800);
  const [line] = useState(
    () => LINES[Math.floor(Math.random() * LINES.length)],
  );

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const scale = beat.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.25, 1],
  });

  return (
    <View
      style={styles.root}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      <View
        style={[styles.content, { paddingTop: Math.max(insets.top, 20) + 8 }]}
      >
        <Text style={styles.line}>{line}</Text>

        <View style={styles.ring}>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Svg width={228} height={228}>
              <Circle
                cx={114}
                cy={114}
                r={107}
                stroke="#1A201B"
                strokeWidth={14}
                fill="none"
              />
              {/* Circumference is about 672 */}
              <Circle
                cx={114}
                cy={114}
                r={107}
                stroke={ACCENT}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray="180 492"
                fill="none"
              />
              <Circle
                cx={114}
                cy={114}
                r={88}
                stroke="#FF4FD8"
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray="60 493"
                fill="none"
              />
            </Svg>
          </Animated.View>
          <Animated.Text style={[styles.emoji, { transform: [{ scale }] }]}>
            ⚡
          </Animated.Text>
        </View>

        <Block height={56} shimmer={shimmer} tint="#24310B" />
        <Block height={58} shimmer={shimmer} />
        <Block height={58} shimmer={shimmer} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#050706", // solid, so the page can't show through
    overflow: "hidden",
    zIndex: 999,
    elevation: 999, // Android stacking order
  },
  content: {
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 18,
    gap: 16,
  },
  line: { color: "#F4F7F2", fontSize: 24, fontWeight: "800" },
  ring: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
  emoji: { position: "absolute", fontSize: 56 },
  block: { borderRadius: 14, overflow: "hidden" },
  shine: {
    width: 70,
    height: "100%",
    backgroundColor: "rgba(183, 255, 0, 0.14)",
  },
});
