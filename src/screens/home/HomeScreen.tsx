import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { makeTheme } from '../../theme';
import { fmtAmt, displayInUnit, unitLabel } from '../../utils/formatters';
import ProgressRing from '../../components/ProgressRing';
import ProgressBottle from '../../components/ProgressBottle';
import QuickAddButton from '../../components/QuickAddButton';
import CustomAmountSheet from '../../components/CustomAmountSheet';
import { IconDroplet, IconFlame, IconTrash, IconPlus } from '../../components/Icons';
import { supabase } from '../../lib/supabase';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dateKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

const { width: W } = Dimensions.get('window');

export default function HomeScreen() {
  const { state, actions } = useApp();
  const { user } = useAuth();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const [animateKey, setAnimateKey] = useState(0);
  const [splashMsg, setSplashMsg] = useState<string | null>(null);
  const [pastTotals, setPastTotals] = useState<Record<string, number>>({});

  // Fetch past 30 days (excluding today) once per login
  useEffect(() => {
    if (!state.userId) return;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    supabase
      .from('water_entries')
      .select('ml, logged_at')
      .eq('user_id', state.userId)
      .gte('logged_at', thirtyDaysAgo.toISOString())
      .lt('logged_at', todayStart.toISOString())
      .then(({ data }) => {
        if (!data) return;
        const totals: Record<string, number> = {};
        data.forEach(e => {
          const key = dateKey(new Date(e.logged_at));
          totals[key] = (totals[key] || 0) + e.ml;
        });
        setPastTotals(totals);
      });
  }, [state.userId]);

  // Streak: consecutive past days meeting goal, +1 if today also meets goal
  const streak = useMemo(() => {
    let s = 0;
    const now = new Date();
    for (let i = 1; i <= 30; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      if ((pastTotals[dateKey(d)] ?? 0) >= state.goalMl) {
        s++;
      } else {
        break;
      }
    }
    if (state.intakeMl >= state.goalMl) s++;
    return s;
  }, [pastTotals, state.intakeMl, state.goalMl]);

  // Dynamic date label: "Today, Mon 2"
  const now = new Date();
  const dateLabel = `Today, ${DAY_NAMES[now.getDay()]} ${now.getDate()} ${MONTH_NAMES[now.getMonth()]}`;

  // Name: first part of email before @
  const displayName = user?.email?.split('@')[0] ?? 'there';

  const pct = state.intakeMl / state.goalMl;
  const Progress = state.progressStyle === 'bottle' ? ProgressBottle : ProgressRing;

  const addWater = (ml: number) => {
    actions.addEntry(ml);
    setAnimateKey(k => k + 1);
    setSplashMsg(`+${fmtAmt(ml, state.units)}`);
    setTimeout(() => setSplashMsg(null), 1400);
  };

  const greeting = (() => {
    if (pct >= 1) return "You're crushing it 🎉";
    if (pct >= 0.7) return 'Almost there!';
    if (pct >= 0.4) return 'Halfway, keep going.';
    if (pct >= 0.1) return 'Great start, you got this.';
    return "Let's start your day strong.";
  })();

  return (
    <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top + 4 }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting strip */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={[styles.dateLabel, { color: T.fgSoft }]}>{dateLabel}</Text>
            <Text style={[styles.greeting, { color: T.fg }]}>Hi, {displayName}</Text>
          </View>
          <View style={[styles.streakBadge, { backgroundColor: T.surface, borderColor: T.line }]}>
            <IconFlame size={18} color="#FF7A2B" filled />
            <Text style={[styles.streakNum, { color: T.fg }]}>{streak}</Text>
          </View>
        </View>

        {/* Coach line */}
        <Text style={[styles.coachLine, { color: T.fgSoft }]}>{greeting}</Text>

        {/* Progress visualisation */}
        <View style={styles.progressWrapper}>
          <Progress
            pct={pct}
            current={displayInUnit(state.intakeMl, state.units)}
            goal={displayInUnit(state.goalMl, state.units)}
            unitLabel={unitLabel(state.units)}
            accent={T.accent}
            accentSoft={T.accentSoft}
            dark={T.dark}
            animateKey={animateKey}
          />
          {splashMsg && (
            <View style={[styles.splash, { backgroundColor: T.accent }]}>
              <Text style={styles.splashText}>{splashMsg}</Text>
            </View>
          )}
        </View>

        {/* Quick add */}
        <View style={styles.quickAddSection}>
          <Text style={[styles.sectionLabel, { color: T.fgSoft }]}>Quick add</Text>
          <View style={styles.quickAddRow}>
            {[250, 500, 750, 1000].map(ml => (
              <QuickAddButton
                key={ml}
                amountMl={ml}
                units={state.units}
                onPress={addWater}
                T={T}
              />
            ))}
          </View>
          <TouchableOpacity
            onPress={actions.openCustomSheet}
            style={[styles.customBtn, { borderColor: T.line2 }]}
          >
            <IconPlus size={18} color={T.fg} />
            <Text style={[styles.customBtnLabel, { color: T.fg }]}>Custom amount</Text>
          </TouchableOpacity>
        </View>

        {/* Today's log */}
        <View style={styles.logSection}>
          <View style={styles.logHeader}>
            <Text style={[styles.logTitle, { color: T.fg }]}>Today's log</Text>
            <Text style={[styles.logCount, { color: T.fgSoft }]}>
              {state.entries.length} {state.entries.length === 1 ? 'entry' : 'entries'}
            </Text>
          </View>

          {state.entries.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: T.surface }]}>
              <IconDroplet size={28} color={T.accent} />
              <Text style={[styles.emptyText, { color: T.fgSoft }]}>
                No entries yet — tap a quick-add above to start.
              </Text>
            </View>
          ) : (
            <View style={styles.logList}>
              {state.entries.map(entry => (
                <View key={entry.id} style={[styles.logEntry, { backgroundColor: T.surface }]}>
                  <View style={[styles.logIcon, { backgroundColor: T.accentSoft }]}>
                    <IconDroplet size={18} color={T.accent} filled />
                  </View>
                  <View style={styles.logInfo}>
                    <Text style={[styles.logAmount, { color: T.fg }]}>
                      {fmtAmt(entry.ml, state.units)}
                    </Text>
                    <Text style={[styles.logTime, { color: T.fgSoft }]}>{entry.time}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => actions.removeEntry(entry.id)}
                    style={styles.deleteBtn}
                  >
                    <IconTrash size={18} color={T.fgSoft} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={{ height: 12 }} />
      </ScrollView>

      {/* Custom amount sheet */}
      {state.customSheetOpen && (
        <CustomAmountSheet
          T={T}
          units={state.units}
          onCommit={addWater}
          onClose={actions.closeCustomSheet}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 20 },
  greetingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 8,
  },
  dateLabel: { fontSize: 13, fontWeight: '500' },
  greeting: { fontSize: 22, fontWeight: '700', letterSpacing: -0.44, marginTop: 2 },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1,
  },
  streakNum: { fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  coachLine: { paddingHorizontal: 20, paddingBottom: 18, fontSize: 15, fontWeight: '500', letterSpacing: -0.075 },
  progressWrapper: { paddingHorizontal: 20, paddingBottom: 24, alignItems: 'center', position: 'relative' },
  splash: {
    position: 'absolute', top: 12,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 999, alignSelf: 'center',
  },
  splashText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  quickAddSection: { paddingHorizontal: 20 },
  sectionLabel: { fontSize: 13, fontWeight: '600', marginBottom: 10, letterSpacing: -0.065 },
  quickAddRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  customBtn: {
    height: 48, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  customBtnLabel: { fontSize: 14, fontWeight: '600' },
  logSection: { paddingHorizontal: 20, paddingTop: 24 },
  logHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  logTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.24 },
  logCount: { fontSize: 13, fontVariant: ['tabular-nums'] },
  emptyState: {
    padding: 28, borderRadius: 18, alignItems: 'center', gap: 8,
  },
  emptyText: { fontSize: 14, fontWeight: '500', textAlign: 'center', marginTop: 8 },
  logList: { gap: 6 },
  logEntry: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, paddingHorizontal: 14, borderRadius: 14,
  },
  logIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logInfo: { flex: 1, minWidth: 0 },
  logAmount: { fontSize: 15, fontWeight: '600', letterSpacing: -0.15, fontVariant: ['tabular-nums'] },
  logTime: { fontSize: 12, fontVariant: ['tabular-nums'] },
  deleteBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
