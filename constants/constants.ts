export const BAR_HEIGHT = 60;
export const MAX_BAR_WIDTH = 440;
export interface CircleMember {
  id: string;
  name: string;
  completed: number;
  target: number;
}


export interface CircleTabProps {
  data?: CircleData;
  onPressInvite?: () => void;
  onPressMember?: (member: CircleMember) => void;
  onPressCheer?: (member: CircleMember) => void;
}

export interface CircleData {
  groupName: string;
  subtitle: string;
  streakWeeks: number;
  streakShieldsLeft: number;
  members: CircleMember[];
}

export const COLORS = {
  screenBg: "#050706",
  topGlow: "#101A10",
  cardBg: "#0E1410",
  cardBgEnd: "#151F16",
  cardBorder: "rgba(255, 255, 255, 0.09)",
  accent: "#B7FF00",
  accentGlow: "rgba(183, 255, 0, 0.14)",
  accentText: "#101800",
  textPrimary: "#F4F7F2",
  textSecondary: "#A4AEA5",
};

export const DEFAULT_DATA: CircleData = {
  groupName: "Morning Crew",
  subtitle: "Demo friends",
  streakWeeks: 6,
  streakShieldsLeft: 1,
  members: [
    { id: "amina", name: "Amina", completed: 2, target: 3 },
    { id: "brian", name: "Brian", completed: 3, target: 3 },
    { id: "chen", name: "Chen", completed: 1, target: 3 },
  ],
};
