import React from "react";
import Svg, { Path } from "react-native-svg";
import type { TabKey } from "./FloatingTabBar";

const PATHS: Record<TabKey, string> = {
  // House
  stats: "M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5",
  // Two people
  circle:
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.5a4 4 0 0 1 0 7.5M18 14.5a6 6 0 0 1 4 5.5v1",
  // Feed cards
  ranks: "M4 3h16v7H4zM4 14h16v7H4z",
  // Play button
  badges: "M3 5h18v14H3zM10 9l5 3-5 3z",
};

export default function TabIcon({
  tab,
  color,
}: {
  tab: TabKey;
  color: string;
}) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d={PATHS[tab]}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
