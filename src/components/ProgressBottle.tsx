import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Path, Rect, ClipPath, Defs, LinearGradient, Stop, G, Line } from 'react-native-svg';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface Props {
  pct: number;
  current: number;
  goal: number;
  unitLabel: string;
  accent: string;
  accentSoft: string;
  dark: boolean;
  animateKey?: number;
}

const W = 200;
const H = 260;
const BODY_TOP = 50;
const BODY_BOTTOM = H - 10;
const BODY_LEFT = 24;
const BODY_RIGHT = W - 24;
const NECK_W = 60;

const PATH_D = `
  M ${(W - NECK_W) / 2} 8
  L ${(W + NECK_W) / 2} 8
  L ${(W + NECK_W) / 2} 30
  Q ${(W + NECK_W) / 2} 50, ${BODY_RIGHT} ${BODY_TOP + 8}
  L ${BODY_RIGHT} ${BODY_BOTTOM - 24}
  Q ${BODY_RIGHT} ${BODY_BOTTOM}, ${BODY_RIGHT - 24} ${BODY_BOTTOM}
  L ${BODY_LEFT + 24} ${BODY_BOTTOM}
  Q ${BODY_LEFT} ${BODY_BOTTOM}, ${BODY_LEFT} ${BODY_BOTTOM - 24}
  L ${BODY_LEFT} ${BODY_TOP + 8}
  Q ${(W - NECK_W) / 2} 50, ${(W - NECK_W) / 2} 30
  Z
`;

const FILL_RANGE = BODY_BOTTOM - BODY_TOP;

export default function ProgressBottle({ pct, current, goal, unitLabel, accent, accentSoft, dark, animateKey }: Props) {
  const clamped = Math.min(pct, 1);
  const animatedPct = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    Animated.timing(animatedPct, {
      toValue: clamped,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clamped, animateKey]);

  const waterY = animatedPct.interpolate({
    inputRange: [0, 1],
    outputRange: [BODY_BOTTOM, BODY_BOTTOM - FILL_RANGE],
  });

  const pctDisplay = Math.round(clamped * 100);
  const fgColor = dark ? '#fff' : '#0B1220';
  const mutedColor = dark ? 'rgba(255,255,255,0.6)' : 'rgba(11,18,32,0.55)';
  const trackBg = dark ? 'rgba(255,255,255,0.04)' : accentSoft;
  const outlineColor = dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.08)';
  const capColor = dark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)';
  const tickColor = dark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)';

  return (
    <View style={styles.container}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <ClipPath id="bottle-clip">
            <Path d={PATH_D} />
          </ClipPath>
          <LinearGradient id="water-grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={accent} stopOpacity="0.85" />
            <Stop offset="100%" stopColor={accent} stopOpacity="1" />
          </LinearGradient>
        </Defs>

        {/* Track background */}
        <Path d={PATH_D} fill={trackBg} />

        {/* Water fill clipped to bottle shape */}
        <G clipPath="url(#bottle-clip)">
          <AnimatedRect
            x="0"
            y={waterY}
            width={W}
            height={H}
            fill="url(#water-grad)"
          />
        </G>

        {/* Bottle outline */}
        <Path d={PATH_D} fill="none" stroke={outlineColor} strokeWidth="1.5" />

        {/* Cap */}
        <Rect
          x={(W - NECK_W) / 2 + 4}
          y="4"
          width={NECK_W - 8}
          height="10"
          rx="3"
          fill={capColor}
        />

        {/* Tick marks at 25%, 50%, 75% */}
        {[0.25, 0.5, 0.75].map((t, i) => (
          <Line
            key={i}
            x1={BODY_LEFT + 4}
            x2={BODY_LEFT + 14}
            y1={BODY_BOTTOM - FILL_RANGE * t}
            y2={BODY_BOTTOM - FILL_RANGE * t}
            stroke={tickColor}
            strokeWidth="1"
          />
        ))}
      </Svg>

      {/* Side label */}
      <View style={styles.sideLabel}>
        <Text style={[styles.pctText, { color: fgColor }]}>
          {pctDisplay}
          <Text style={[styles.pctSign, { color: fgColor }]}>%</Text>
        </Text>
        <Text style={[styles.currentText, { color: fgColor }]}>
          {current} {unitLabel}
        </Text>
        <Text style={[styles.goalText, { color: mutedColor }]}>
          of {goal} {unitLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: W + 100,
    height: H,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideLabel: {
    marginLeft: 16,
    minWidth: 88,
  },
  pctText: {
    fontSize: 36,
    fontWeight: '600',
    letterSpacing: -1.08,
    lineHeight: 40,
    fontVariant: ['tabular-nums'],
  },
  pctSign: {
    fontSize: 18,
    opacity: 0.55,
    fontWeight: '500',
  },
  currentText: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  goalText: {
    fontSize: 12,
    opacity: 0.7,
    fontVariant: ['tabular-nums'],
  },
});
