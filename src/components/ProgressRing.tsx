import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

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

const SIZE = 260;
const STROKE = 18;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

export default function ProgressRing({ pct, current, goal, unitLabel, accent, accentSoft, dark, animateKey }: Props) {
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

  const strokeDashoffset = animatedPct.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRC, 0],
  });

  const pctDisplay = Math.round(clamped * 100);
  const fgColor = dark ? '#fff' : '#0B1220';
  const mutedColor = dark ? 'rgba(255,255,255,0.65)' : 'rgba(11,18,32,0.55)';

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE} style={styles.svg}>
        {/* Track */}
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={accentSoft}
          strokeWidth={STROKE}
        />
        {/* Progress arc */}
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={accent}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={strokeDashoffset}
        />
      </Svg>
      {/* Center label */}
      <View style={styles.label} pointerEvents="none">
        <Text style={[styles.pctText, { color: fgColor }]}>
          {pctDisplay}
          <Text style={[styles.pctSign, { color: fgColor }]}>%</Text>
        </Text>
        <Text style={[styles.subText, { color: mutedColor }]}>
          {current}{' '}
          <Text style={{ opacity: 0.55 }}>
            / {goal} {unitLabel}
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    alignSelf: 'center',
    position: 'relative',
  },
  svg: {
    transform: [{ rotate: '-90deg' }],
  },
  label: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pctText: {
    fontSize: 56,
    fontWeight: '600',
    letterSpacing: -2.24,
    lineHeight: 60,
    fontVariant: ['tabular-nums'],
  },
  pctSign: {
    fontSize: 28,
    fontWeight: '500',
    opacity: 0.55,
  },
  subText: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
});
