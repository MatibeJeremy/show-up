import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Line, Rect } from "react-native-svg";
import { BAR_HEIGHT, MAX_BAR_WIDTH } from "../constants/constants";
import TabIcon from "./TabIcon";

export type TabKey = "stats" | "circle" | "ranks" | "badges";

interface TabItem {
  key: TabKey;
  label: string;
}

const LEFT_TABS: TabItem[] = [
  { key: "stats", label: "Home" },
  { key: "circle", label: "Crew" },
];

const RIGHT_TABS: TabItem[] = [
  { key: "ranks", label: "Feed" },
  { key: "badges", label: "Videos" },
];

const COLORS = {
  barBg: "rgba(14, 20, 16, 0.86)",
  barBorder: "rgba(255, 255, 255, 0.09)",
  accent: "#B7FF00",
  activeText: "#F4F7F2",
  inactiveText: "#A4AEA5",
  activePill: "rgba(183, 255, 0, 0.12)",
  centerGlow: "rgba(183, 255, 0, 0.14)",
};

interface FloatingTabBarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onCenterPress: () => void;
  style?: ViewStyle;
}

function DumbbellIcon({ color = COLORS.accent }: { color?: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 28 28" fill="none">
      <Line
        x1={8}
        y1={14}
        x2={20}
        y2={14}
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Rect x={6.2} y={9.5} width={2.6} height={9} rx={1.3} fill={color} />
      <Rect x={19.2} y={9.5} width={2.6} height={9} rx={1.3} fill={color} />
      <Rect x={3} y={11.2} width={2.2} height={5.6} rx={1.1} fill={color} />
      <Rect x={22.8} y={11.2} width={2.2} height={5.6} rx={1.1} fill={color} />
    </Svg>
  );
}

function renderTabGroup(
  tabs: TabItem[],
  activeTab: TabKey,
  onSelectTab: (tab: TabKey) => void,
) {
  return (
    <View style={styles.tabGroup}>
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => [
              styles.tabButton,
              isActive && styles.tabButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <TabIcon
              tab={tab.key}
              color={isActive ? COLORS.accent : COLORS.inactiveText}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                { color: isActive ? COLORS.activeText : COLORS.inactiveText },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FloatingTabBar({
  activeTab,
  onSelectTab,
  onCenterPress,
  style,
}: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12);

  return (
    <View
      style={[styles.wrapper, { bottom: bottomOffset }, style]}
      pointerEvents="box-none"
    >
      <View style={styles.bar}>
        {renderTabGroup(LEFT_TABS, activeTab, onSelectTab)}

        <Pressable
          onPress={onCenterPress}
          accessibilityRole="button"
          accessibilityLabel="Start workout"
          style={({ pressed }) => [
            styles.centerButton,
            pressed && styles.centerPressed,
          ]}
        >
          <DumbbellIcon color={COLORS.accent} />
        </Pressable>

        {renderTabGroup(RIGHT_TABS, activeTab, onSelectTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 14,
    zIndex: 20,
  },
  bar: {
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    backgroundColor: COLORS.barBg,
    borderWidth: 1,
    borderColor: COLORS.barBorder,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    gap: 4,
    ...Platform.select({
      web: {
        backdropFilter: "blur(18px)",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.55)",
      } as ViewStyle,
      default: {
        elevation: 10,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.45,
        shadowRadius: 16,
      },
    }),
  },
  tabGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  tabButtonActive: {
    backgroundColor: COLORS.activePill,
  },
  tabButton: {
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  centerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.centerGlow,
  },
  centerPressed: {
    transform: [{ scale: 0.93 }],
  },
  pressed: {
    opacity: 0.72,
  },
});
