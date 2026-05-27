import React from 'react';
import Svg, { Path, Rect, Circle, Polyline, G, Line } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
  filled?: boolean;
}

export const IconDroplet = ({ size = 24, color = 'currentColor', filled = false }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : 'none'}>
    <Path d="M12 3.5 C 12 3.5, 5 10.5, 5 15 a 7 7 0 0 0 14 0 c 0 -4.5 -7 -11.5 -7 -11.5 z"
      stroke={color} strokeWidth={filled ? 0 : 1.7} strokeLinejoin="round" fill={filled ? color : 'none'} />
  </Svg>
);

export const IconHome = ({ size = 24, color = 'currentColor', filled = false }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 11 L12 4 L20 11 V20 a1 1 0 0 1 -1 1 H15 V14 H9 V21 H5 a1 1 0 0 1 -1 -1 Z"
      fill={filled ? color : 'none'} stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
  </Svg>
);

export const IconChart = ({ size = 24, color = 'currentColor', filled = false }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="4" y="13" width="4" height="7" rx="1" fill={filled ? color : 'none'} stroke={color} strokeWidth="1.7" />
    <Rect x="10" y="8" width="4" height="12" rx="1" fill={filled ? color : 'none'} stroke={color} strokeWidth="1.7" />
    <Rect x="16" y="4" width="4" height="16" rx="1" fill={filled ? color : 'none'} stroke={color} strokeWidth="1.7" />
  </Svg>
);

export const IconGear = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="3" fill="none" stroke={color} strokeWidth="1.7" />
    <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
      fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
  </Svg>
);

export const IconPlus = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 5V19M5 12H19" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const IconMinus = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5 12H19" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const IconTrash = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 6H21M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"
      stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);

interface ChevronProps extends IconProps { dir?: 'right' | 'left' | 'up' | 'down'; }
export const IconChevron = ({ size = 24, color = 'currentColor', dir = 'right' }: ChevronProps) => {
  const map = { right: '9 6 15 12 9 18', left: '15 6 9 12 15 18', down: '6 9 12 15 18 9', up: '18 15 12 9 6 15' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polyline points={map[dir]} stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

export const IconFlame = ({ size = 24, color = 'currentColor', filled = false }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : 'none'}>
    <Path d="M12 2 C 14 6 18 7 18 13 a 6 6 0 0 1 -12 0 C 6 9 8 9 9 6 C 10 9 11 5 12 2 z"
      stroke={color} strokeWidth="1.6" strokeLinejoin="round" fill={filled ? color : 'none'} />
  </Svg>
);

export const IconCheck = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 12L10 18L20 6" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);

export const IconLock = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="5" y="10" width="14" height="10" rx="2" stroke={color} strokeWidth="1.7" fill="none" />
    <Path d="M8 10V7a4 4 0 0 1 8 0v3" stroke={color} strokeWidth="1.7" fill="none" />
  </Svg>
);

export const IconClock = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="9" fill="none" stroke={color} strokeWidth="1.7" />
    <Path d="M12 7V12L15 14" stroke={color} strokeWidth="1.7" strokeLinecap="round" fill="none" />
  </Svg>
);

export const IconArrowRight = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5 12H19M13 6L19 12L13 18" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);

export const IconClose = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M6 6L18 18M18 6L6 18" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </Svg>
);

export const IconPencil = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M14 4l6 6L8 22H2v-6L14 4z" stroke={color} strokeWidth="1.6" fill="none" strokeLinejoin="round" />
  </Svg>
);

export const IconSun = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.7" fill="none" />
    <G stroke={color} strokeWidth="1.7" strokeLinecap="round">
      <Path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </G>
  </Svg>
);

export const IconMail = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="5" width="18" height="14" rx="3" stroke={color} strokeWidth="1.6" />
    <Path d="M3 7l9 6 9-6" stroke={color} strokeWidth="1.6" />
  </Svg>
);

export const IconUser = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="9" r="4" stroke={color} strokeWidth="1.6" />
    <Path d="M4 21a8 8 0 0 1 16 0" stroke={color} strokeWidth="1.6" />
  </Svg>
);

export const IconKeyhole = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="10" width="14" height="10" rx="2" stroke={color} strokeWidth="1.6" />
    <Path d="M8 10V7a4 4 0 0 1 8 0v3" stroke={color} strokeWidth="1.6" />
  </Svg>
);

export const IconCrown = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 8 L 7 13 L 12 5 L 17 13 L 21 8 V 18 a 1 1 0 0 1 -1 1 H 4 a 1 1 0 0 1 -1 -1 Z"
      fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
  </Svg>
);

export const IconMoon = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M20 14 A 8 8 0 0 1 10 4 A 8 8 0 1 0 20 14 Z" fill="none" stroke={color} strokeWidth="1.6" />
  </Svg>
);

export const IconWave = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M2 10 Q 6 6, 10 10 T 18 10 T 22 10 V 18 H 2 Z" fill="none" stroke={color} strokeWidth="1.6" />
  </Svg>
);
