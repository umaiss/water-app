import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, Ellipse } from 'react-native-svg';

import { useApp } from '../../context/AppContext';
import { makeTheme } from '../../theme';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { IconArrowRight } from '../../components/Icons';

type Props = NativeStackScreenProps<RootStackParamList, 'OnbWelcome'>;

function OnbProgress({ step, T }: { step: number; T: ReturnType<typeof makeTheme> }) {
  const inactiveBg = T.dark ? 'rgba(255,255,255,0.18)' : 'rgba(11,18,32,0.12)';
  return (
    <View style={styles.progress}>
      {[0, 1, 2].map(i => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              width: i === step ? 24 : 8,
              backgroundColor: i === step ? T.accent : inactiveBg,
            },
          ]}
        />
      ))}
    </View>
  );
}

export default function WelcomeScreen({ navigation }: Props) {
  const { state } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <OnbProgress step={0} T={T} />
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={[styles.skip, { color: T.fgSoft }]}>Sign in</Text>
        </TouchableOpacity>
      </View>

      {/* Illustration */}
      <View style={styles.illustration}>
        <View style={[styles.radialBg, { backgroundColor: `${T.accent}22` }]} />
        <Svg width="200" height="240" viewBox="0 0 200 240">
          <Defs>
            <LinearGradient id="drop-grad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={T.accent} stopOpacity="0.55" />
              <Stop offset="100%" stopColor={T.accent} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          {/* Floating drops */}
          <Circle cx="40" cy="50" r="6" fill={T.accent} opacity="0.4" />
          <Circle cx="170" cy="80" r="4" fill={T.accent} opacity="0.5" />
          <Circle cx="30" cy="180" r="5" fill={T.accent} opacity="0.35" />
          <Circle cx="175" cy="200" r="4" fill={T.accent} opacity="0.4" />
          {/* Main drop */}
          <Path
            d="M100 30 C 100 30, 50 110, 50 160 a 50 50 0 0 0 100 0 c 0 -50 -50 -130 -50 -130 z"
            fill="url(#drop-grad)"
          />
          {/* Shine */}
          <Ellipse cx="85" cy="140" rx="9" ry="22" fill="#fff" opacity="0.35" />
        </Svg>
      </View>

      {/* Text content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: T.fg }]}>
          Stay hydrated,{'\n'}stay you.
        </Text>
        <Text style={[styles.subtitle, { color: T.fgSoft }]}>
          Track your water in two taps. Build the habit. Feel the difference within a week.
        </Text>
      </View>

      {/* CTA */}
      <View style={[styles.ctaWrapper, { paddingBottom: insets.bottom + 24 }]}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Signup')}
          style={[styles.cta, { backgroundColor: T.accent }]}
        >
          <Text style={styles.ctaLabel}>Get started</Text>
          <IconArrowRight size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    height: 44,
    paddingTop: 8,
  },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
  skip: { fontSize: 14, fontWeight: '500', paddingVertical: 8, paddingHorizontal: 12 },
  illustration: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
    position: 'relative',
  },
  radialBg: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  content: { paddingHorizontal: 24, paddingBottom: 24 },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.64,
    lineHeight: 36,
    marginBottom: 12,
  },
  subtitle: { fontSize: 16, lineHeight: 24 },
  ctaWrapper: { paddingHorizontal: 24 },
  cta: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
  },
  ctaLabel: { color: '#fff', fontSize: 17, fontWeight: '600', letterSpacing: -0.17 },
});
