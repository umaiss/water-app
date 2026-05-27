import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line } from 'react-native-svg';

import { useApp } from '../../context/AppContext';
import { makeTheme } from '../../theme';
import { goalDisplay, goalUnit } from '../../utils/formatters';
import { IconDroplet, IconCheck, IconFlame, IconClock, IconLock } from '../../components/Icons';

interface DayData { day: string; ml: number; isToday?: boolean; }

const CHART_H = 130;

function BarChart({ data, goalMl, T }: { data: DayData[]; goalMl: number; T: ReturnType<typeof makeTheme> }) {
  const maxVal = Math.max(goalMl, ...data.map(d => d.ml)) * 1.15;

  return (
    <View>
      <View style={{ height: CHART_H, flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 4, position: 'relative' }}>
        {/* Goal line */}
        <View style={{
          position: 'absolute', left: 4, right: 4,
          bottom: (goalMl / maxVal) * CHART_H,
          borderTopWidth: 1.5, borderColor: `${T.accent}88`, borderStyle: 'dashed',
          zIndex: 1,
        }} />
        {data.map((d, i) => {
          const h = Math.max(4, (d.ml / maxVal) * CHART_H);
          const hit = d.ml >= goalMl;
          const barColor = d.isToday ? T.accent : hit ? `${T.accent}99` : `${T.accent}44`;
          return (
            <View key={i} style={{ flex: 1, height: CHART_H, justifyContent: 'flex-end', alignItems: 'center' }}>
              {d.isToday && (
                <Text style={[styles.nowLabel, { color: T.accent }]}>NOW</Text>
              )}
              <View style={{ width: '100%', height: h, borderRadius: 8, backgroundColor: barColor }} />
            </View>
          );
        })}
      </View>
      {/* Day labels */}
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 4, marginTop: 8 }}>
        {data.map((d, i) => (
          <Text key={i} style={[
            styles.dayLabel,
            { flex: 1, color: d.isToday ? T.accent : T.fgSoft, fontWeight: d.isToday ? '700' : '500' },
          ]}>{d.day}</Text>
        ))}
      </View>
    </View>
  );
}

function StatCard({ T, icon, label, value, bgColor }: {
  T: ReturnType<typeof makeTheme>; icon: React.ReactNode; label: string; value: string; bgColor: string;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: T.surface }]}>
      <View style={[styles.statIcon, { backgroundColor: bgColor }]}>{icon}</View>
      <Text style={[styles.statLabel, { color: T.fgSoft }]}>{label}</Text>
      <Text style={[styles.statValue, { color: T.fg }]}>{value}</Text>
    </View>
  );
}

export default function HistoryScreen() {
  const { state } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'week' | 'month'>('week');

  const weekData: DayData[] = [
    { day: 'Mon', ml: 2400 },
    { day: 'Tue', ml: 1800 },
    { day: 'Wed', ml: 2700 },
    { day: 'Thu', ml: 2100 },
    { day: 'Fri', ml: 2500 },
    { day: 'Sat', ml: 1500 },
    { day: 'Sun', ml: state.intakeMl, isToday: true },
  ];

  const goalMl = state.goalMl;
  const avg = Math.round(weekData.reduce((s, d) => s + d.ml, 0) / 7);
  const daysHit = weekData.filter(d => d.ml >= goalMl).length;
  const totalWeek = weekData.reduce((s, d) => s + d.ml, 0);

  const successBg = T.dark ? 'rgba(31,138,91,0.18)' : '#E6F5EC';
  const warmBg = T.dark ? 'rgba(255,122,43,0.18)' : '#FFEEDF';

  return (
    <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top + 4 }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: T.fg }]}>History</Text>
        </View>

        {/* Tab selector */}
        <View style={styles.tabWrapper}>
          <View style={[styles.tabTrack, { backgroundColor: T.surface }]}>
            <TouchableOpacity
              onPress={() => setTab('week')}
              style={[styles.tabBtn, tab === 'week' && [styles.tabBtnActive, { backgroundColor: T.bg }]]}
            >
              <Text style={[styles.tabLabel, { color: tab === 'week' ? T.fg : T.fgSoft }]}>Week</Text>
            </TouchableOpacity>
            <View style={[styles.tabBtn, { opacity: 0.55 }]}>
              <Text style={[styles.tabLabel, { color: T.fgSoft }]}>Month</Text>
              <IconLock size={13} color={T.fgSoft} />
            </View>
          </View>
        </View>

        {/* Bar chart card */}
        <View style={styles.chartPad}>
          <View style={[styles.chartCard, { backgroundColor: T.surface }]}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.chartSub, { color: T.fgSoft }]}>This week</Text>
                <Text style={[styles.chartTotal, { color: T.fg }]}>
                  {goalDisplay(totalWeek, state.units)} {goalUnit(state.units)}
                </Text>
              </View>
              <View style={styles.goalBadge}>
                <View style={[styles.goalDot, { backgroundColor: T.accent }]} />
                <Text style={[styles.goalText, { color: T.fgSoft }]}>
                  Goal {goalDisplay(goalMl, state.units)}{goalUnit(state.units)}
                </Text>
              </View>
            </View>
            <BarChart data={weekData} goalMl={goalMl} T={T} />
          </View>
        </View>

        {/* Stat cards */}
        <View style={styles.statsGrid}>
          <StatCard T={T}
            icon={<IconDroplet size={18} color={T.accent} filled />}
            label="Daily average" value={`${goalDisplay(avg, state.units)}${goalUnit(state.units)}`}
            bgColor={T.accentSoft}
          />
          <StatCard T={T}
            icon={<IconCheck size={18} color="#1F8A5B" />}
            label="Goal achieved" value={`${daysHit}/7`}
            bgColor={successBg}
          />
          <StatCard T={T}
            icon={<IconFlame size={18} color="#FF7A2B" filled />}
            label="Current streak" value="3 days"
            bgColor={warmBg}
          />
          <StatCard T={T}
            icon={<IconClock size={18} color={T.fgSoft} />}
            label="Total this week" value={`${goalDisplay(totalWeek, state.units)}${goalUnit(state.units)}`}
            bgColor={T.surface}
          />
        </View>

        {/* Insight strip */}
        <View style={styles.insightPad}>
          <View style={[styles.insight, { backgroundColor: T.accentSoft }]}>
            <View style={styles.insightIcon}>
              <IconDroplet size={18} color={T.accent} filled />
            </View>
            <Text style={[styles.insightText, { color: T.accent }]}>
              You hit your goal {daysHit} days this week — keep the streak alive today!
            </Text>
          </View>
        </View>

        <View style={{ height: 8 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 20 },
  titleRow: { paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.56, marginTop: 4 },
  tabWrapper: { paddingHorizontal: 20, paddingBottom: 20 },
  tabTrack: { flexDirection: 'row', padding: 4, borderRadius: 12, alignSelf: 'flex-start', gap: 4 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 9, gap: 6 },
  tabBtnActive: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 1 },
  tabLabel: { fontSize: 13, fontWeight: '600' },
  chartPad: { paddingHorizontal: 20, paddingBottom: 20 },
  chartCard: { borderRadius: 22, padding: 20, paddingBottom: 16 },
  chartHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 8 },
  chartSub: { fontSize: 12, fontWeight: '500' },
  chartTotal: { fontSize: 26, fontWeight: '700', letterSpacing: -0.52, marginTop: 2, fontVariant: ['tabular-nums'] },
  goalBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalDot: { width: 10, height: 10, borderRadius: 3 },
  goalText: { fontSize: 12, fontWeight: '500' },
  nowLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginBottom: 2 },
  dayLabel: { textAlign: 'center', fontSize: 11 },
  statsGrid: { paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47.5%', borderRadius: 18, padding: 14, paddingVertical: 14 },
  statIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statLabel: { fontSize: 12, fontWeight: '500', marginBottom: 2 },
  statValue: { fontSize: 18, fontWeight: '700', letterSpacing: -0.36, fontVariant: ['tabular-nums'] },
  insightPad: { paddingHorizontal: 20, paddingTop: 20 },
  insight: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16 },
  insightIcon: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  insightText: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: '500' },
});
