import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useApp } from '../../context/AppContext';
import { makeTheme } from '../../theme';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { IconDroplet, IconArrowRight, IconPlus, IconMinus } from '../../components/Icons';

type Props = NativeStackScreenProps<RootStackParamList, 'OnbWeight'>;

function OnbProgress({ step, T }: { step: number; T: ReturnType<typeof makeTheme> }) {
  const inactiveBg = T.dark ? 'rgba(255,255,255,0.18)' : 'rgba(11,18,32,0.12)';
  return (
    <View style={styles.progress}>
      {[0, 1, 2].map(i => (
        <View key={i} style={[styles.dot, { width: i === step ? 24 : 8, backgroundColor: i === step ? T.accent : inactiveBg }]} />
      ))}
    </View>
  );
}

export default function WeightScreen({ navigation }: Props) {
  const { state, actions } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const [weightKg, setWeightKg] = useState(72);
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');

  const displayWeight = unit === 'kg' ? weightKg : Math.round(weightKg * 2.20462);
  const recMl = Math.round(weightKg * 33);
  const goalDisp = state.units === 'oz'
    ? `${Math.round(recMl / 29.5735)} fl oz`
    : `${(recMl / 1000).toFixed(1)} L`;

  const adjust = (delta: number) => {
    const newKg = unit === 'kg'
      ? Math.max(30, Math.min(200, weightKg + delta))
      : Math.max(30, Math.min(200, weightKg + delta / 2.20462));
    setWeightKg(Math.round(newKg * 10) / 10);
  };

  return (
    <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <OnbProgress step={1} T={T} />
        <TouchableOpacity onPress={() => navigation.replace('Login')}>
          <Text style={[styles.skip, { color: T.fgSoft }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <View style={styles.textBlock}>
          <Text style={[styles.title, { color: T.fg }]}>What's your weight?</Text>
          <Text style={[styles.subtitle, { color: T.fgSoft }]}>
            We use this to calculate your ideal daily hydration goal.
          </Text>
        </View>

        {/* Unit toggle */}
        <View style={[styles.unitToggle, { backgroundColor: T.surface }]}>
          {(['kg', 'lbs'] as const).map(u => (
            <TouchableOpacity
              key={u}
              onPress={() => setUnit(u)}
              style={[styles.unitBtn, { backgroundColor: unit === u ? T.accent : 'transparent' }]}
            >
              <Text style={[styles.unitLabel, { color: unit === u ? '#fff' : T.fgSoft }]}>
                {u.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stepper */}
        <View style={styles.stepper}>
          <TouchableOpacity
            onPress={() => adjust(-1)}
            style={[styles.stepBtn, { backgroundColor: T.surface }]}
          >
            <IconMinus size={22} color={T.fg} />
          </TouchableOpacity>
          <View style={styles.weightDisplay}>
            <Text style={[styles.weightNum, { color: T.fg }]}>{Math.round(displayWeight)}</Text>
            <Text style={[styles.weightUnit, { color: T.fgSoft }]}>
              {unit === 'kg' ? 'kilograms' : 'pounds'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => adjust(1)}
            style={[styles.stepBtn, { backgroundColor: T.accent }]}
          >
            <IconPlus size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Recommendation card */}
        <View style={[styles.recCard, { backgroundColor: T.surface }]}>
          <View style={[styles.recIcon, { backgroundColor: T.accentSoft }]}>
            <IconDroplet size={22} color={T.accent} filled />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.recLabel, { color: T.fgSoft }]}>Recommended daily goal</Text>
            <Text style={[styles.recValue, { color: T.fg }]}>{goalDisp}</Text>
          </View>
        </View>
      </View>

      {/* CTA */}
      <View style={[styles.ctaWrapper, { paddingBottom: insets.bottom + 24 }]}>
        <TouchableOpacity
          onPress={() => {
            actions.setWeightKg(weightKg);
            actions.setGoalMl(Math.round(weightKg * 33));
            navigation.navigate('OnbReminders');
          }}
          style={[styles.cta, { backgroundColor: T.accent }]}
        >
          <Text style={styles.ctaLabel}>That looks right</Text>
          <IconArrowRight size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, height: 44, paddingTop: 8,
  },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
  skip: { fontSize: 14, fontWeight: '500', paddingVertical: 8, paddingHorizontal: 12 },
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 8 },
  textBlock: { marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.56, marginBottom: 8, lineHeight: 32 },
  subtitle: { fontSize: 15, lineHeight: 22 },
  unitToggle: {
    alignSelf: 'center', flexDirection: 'row', padding: 4,
    borderRadius: 999, marginBottom: 28,
  },
  unitBtn: { paddingHorizontal: 22, paddingVertical: 8, borderRadius: 999 },
  unitLabel: { fontSize: 14, fontWeight: '600' },
  stepper: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 24, paddingVertical: 20,
  },
  stepBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  weightDisplay: { alignItems: 'center', minWidth: 140 },
  weightNum: { fontSize: 64, fontWeight: '600', letterSpacing: -1.92, lineHeight: 68, fontVariant: ['tabular-nums'] },
  weightUnit: { marginTop: 6, fontSize: 14, fontWeight: '500' },
  recCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 18, borderRadius: 18, marginTop: 'auto' as any, marginBottom: 16,
  },
  recIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  recLabel: { fontSize: 13, fontWeight: '500' },
  recValue: { fontSize: 22, fontWeight: '600', letterSpacing: -0.44, fontVariant: ['tabular-nums'] },
  ctaWrapper: { paddingHorizontal: 24 },
  cta: {
    height: 56, borderRadius: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24,
  },
  ctaLabel: { color: '#fff', fontSize: 17, fontWeight: '600', letterSpacing: -0.17 },
});
