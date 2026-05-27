import React, { useRef } from 'react';
import { TouchableOpacity, View, Text, Animated, StyleSheet } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Theme } from '../theme';
import { fmtAmt, type Units } from '../utils/formatters';

interface Props {
  amountMl: number;
  units: Units;
  onPress: (ml: number) => void;
  T: Theme;
}

function WaterIcon({ amountMl, accent, size = 28 }: { amountMl: number; accent: string; size?: number }) {
  if (amountMl <= 250) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M7 4 L 17 4 L 16 21 L 8 21 Z" fill="none" stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
        <Path d="M7.4 9 L 16.6 9" stroke={accent} strokeWidth="1.4" opacity="0.5" />
        <Rect x="9" y="11" width="6" height="9" rx="1" fill={accent} opacity="0.85" />
      </Svg>
    );
  }
  if (amountMl <= 500) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Rect x="10" y="2" width="4" height="3" rx="1" fill={accent} opacity="0.6" />
        <Path d="M8 8 Q 8 6, 10 5 L 14 5 Q 16 6, 16 8 V 20 a 2 2 0 0 1 -2 2 H 10 a 2 2 0 0 1 -2 -2 Z"
          fill="none" stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
        <Path d="M9 12 V 19 a 1 1 0 0 0 1 1 H 14 a 1 1 0 0 0 1 -1 V 12 Z" fill={accent} opacity="0.85" />
      </Svg>
    );
  }
  if (amountMl <= 750) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Rect x="9" y="2" width="6" height="3" rx="1" fill={accent} opacity="0.6" />
        <Path d="M7 8 Q 7 6, 9 5 L 15 5 Q 17 6, 17 8 V 20 a 2 2 0 0 1 -2 2 H 9 a 2 2 0 0 1 -2 -2 Z"
          fill="none" stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
        <Path d="M8 10 V 19 a 1 1 0 0 0 1 1 H 15 a 1 1 0 0 0 1 -1 V 10 Z" fill={accent} opacity="0.85" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 6 Q 5 4, 7 4 L 16 4 Q 18 4, 18 6 V 8 H 20 a 1 1 0 0 1 1 1 V 12 a 1 1 0 0 1 -1 1 H 18 V 20 a 2 2 0 0 1 -2 2 H 7 a 2 2 0 0 1 -2 -2 Z"
        fill="none" stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
      <Path d="M6 10 V 19 a 1 1 0 0 0 1 1 H 16 a 1 1 0 0 0 1 -1 V 10 Z" fill={accent} opacity="0.85" />
    </Svg>
  );
}

export default function QuickAddButton({ amountMl, units, onPress, T }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, speed: 50 }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  };

  return (
    <TouchableOpacity
      style={[styles.wrapper, { backgroundColor: T.surface }]}
      onPress={() => onPress(amountMl)}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={1}
    >
      <Animated.View style={[styles.inner, { transform: [{ scale }] }]}>
        <WaterIcon amountMl={amountMl} accent={T.accent} />
        <Text style={[styles.label, { color: T.fg }]}>{fmtAmt(amountMl, units)}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    height: 92,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    alignItems: 'center',
    gap: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: -0.13,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
});
