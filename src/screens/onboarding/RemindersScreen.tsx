import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useApp } from '../../context/AppContext';
import { makeTheme } from '../../theme';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { IconArrowRight, IconChevron } from '../../components/Icons';
import { formatHour } from '../../utils/formatters';

type Props = NativeStackScreenProps<RootStackParamList, 'OnbReminders'>;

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

const INTERVALS = [30, 60, 90, 120];

function TimeChip({ label, value, onChange, T }: {
  label: string; value: number; onChange: (v: number) => void; T: ReturnType<typeof makeTheme>;
}) {
  return (
    <View style={[styles.timeChip, { backgroundColor: T.bg }]}>
      <Text style={[styles.timeChipLabel, { color: T.fgSoft }]}>{label}</Text>
      <Text style={[styles.timeChipValue, { color: T.fg }]}>{formatHour(value)}</Text>
      <View style={styles.timeChipArrows}>
        <TouchableOpacity onPress={() => onChange(Math.min(23, value + 1))}>
          <IconChevron size={14} color={T.fgSoft} dir="up" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onChange(Math.max(0, value - 1))}>
          <IconChevron size={14} color={T.fgSoft} dir="down" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function RemindersScreen({ navigation }: Props) {
  const { state, actions } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const [interval, setInterval] = useState(60);
  const [startHour, setStartHour] = useState(8);
  const [endHour, setEndHour] = useState(22);

  const remindersPerDay = Math.round((endHour - startHour) * 60 / interval);

  return (
    <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <OnbProgress step={2} T={T} />
        <TouchableOpacity onPress={() => navigation.replace('Login')}>
          <Text style={[styles.skip, { color: T.fgSoft }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <View style={styles.textBlock}>
          <Text style={[styles.title, { color: T.fg }]}>Set your reminders</Text>
          <Text style={[styles.subtitle, { color: T.fgSoft }]}>
            We'll gently nudge you to drink. You can change this anytime.
          </Text>
        </View>

        {/* Interval selector */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: T.fgSoft }]}>Remind me every</Text>
          <View style={styles.intervalGrid}>
            {INTERVALS.map(m => (
              <TouchableOpacity
                key={m}
                onPress={() => setInterval(m)}
                style={[
                  styles.intervalBtn,
                  { backgroundColor: interval === m ? T.accent : T.surface },
                ]}
              >
                <Text style={[styles.intervalNum, { color: interval === m ? '#fff' : T.fg }]}>
                  {m < 60 ? m : m / 60}
                </Text>
                <Text style={[styles.intervalUnit, { color: interval === m ? 'rgba(255,255,255,0.7)' : T.fgSoft }]}>
                  {m < 60 ? 'min' : `hr${m > 60 ? 's' : ''}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Active hours */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: T.fgSoft }]}>Active hours</Text>
          <View style={[styles.hoursRow, { backgroundColor: T.surface }]}>
            <TimeChip label="From" value={startHour} onChange={setStartHour} T={T} />
            <View style={[styles.hoursDivider, { backgroundColor: T.line }]} />
            <TimeChip label="To" value={endHour} onChange={setEndHour} T={T} />
          </View>
          <Text style={[styles.remindersCount, { color: T.fgSoft }]}>
            ≈ {remindersPerDay} reminders per day
          </Text>
        </View>
      </View>

      {/* CTA */}
      <View style={[styles.ctaWrapper, { paddingBottom: insets.bottom + 24 }]}>
        <TouchableOpacity
          onPress={() => {
            actions.setReminderInterval(interval);
            actions.setStartHour(startHour);
            actions.setEndHour(endHour);
            navigation.replace('Login');
          }}
          style={[styles.cta, { backgroundColor: T.accent }]}
        >
          <Text style={styles.ctaLabel}>You're all set</Text>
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
  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 13, fontWeight: '600', marginBottom: 10, letterSpacing: -0.13 },
  intervalGrid: { flexDirection: 'row', gap: 8 },
  intervalBtn: {
    flex: 1, height: 56, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  intervalNum: { fontSize: 18, fontWeight: '600', letterSpacing: -0.36 },
  intervalUnit: { fontSize: 11, fontWeight: '500' },
  hoursRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 6, borderRadius: 16,
  },
  hoursDivider: { width: 30, height: 1, marginHorizontal: 8 },
  timeChip: { flex: 1, padding: 10, paddingHorizontal: 14, borderRadius: 12, position: 'relative' },
  timeChipLabel: { fontSize: 11, fontWeight: '500', marginBottom: 2 },
  timeChipValue: { fontSize: 22, fontWeight: '600', letterSpacing: -0.44, fontVariant: ['tabular-nums'] },
  timeChipArrows: {
    position: 'absolute', right: 6, top: 0, bottom: 0,
    justifyContent: 'center', gap: 2, paddingVertical: 8,
  },
  remindersCount: { marginTop: 10, fontSize: 12, paddingLeft: 4 },
  ctaWrapper: { paddingHorizontal: 24 },
  cta: {
    height: 56, borderRadius: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24,
  },
  ctaLabel: { color: '#fff', fontSize: 17, fontWeight: '600', letterSpacing: -0.17 },
});
