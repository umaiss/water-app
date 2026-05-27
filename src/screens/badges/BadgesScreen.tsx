import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useApp } from '../../context/AppContext';
import { makeTheme } from '../../theme';
import type { SettingsStackParamList } from '../../navigation/AppNavigator';
import {
  IconDroplet, IconCheck, IconFlame, IconLock, IconSun, IconCrown, IconMoon, IconWave, IconChevron,
} from '../../components/Icons';

type Props = NativeStackScreenProps<SettingsStackParamList, 'Badges'>;

const BADGES = [
  { id: 'first',  title: 'First Drop',     desc: 'Log your first glass',         unlocked: true,  Icon: IconDroplet  },
  { id: 'goal',   title: 'Goal Achiever',  desc: 'Hit your daily goal once',     unlocked: true,  Icon: IconCheck    },
  { id: 's3',     title: '3-Day Streak',   desc: 'Hit goal 3 days in a row',     unlocked: true,  Icon: IconFlame    },
  { id: 's7',     title: '7-Day Streak',   desc: 'Hit goal 7 days in a row',     unlocked: false, Icon: IconFlame    },
  { id: 's30',    title: 'Hydration Hero', desc: '30-day streak champion',       unlocked: false, Icon: IconCrown    },
  { id: 'early',  title: 'Early Bird',     desc: 'Log water before 8am · 5×',   unlocked: false, Icon: IconSun      },
  { id: 'night',  title: 'Night Sipper',   desc: 'Log a drink after 10pm · 5×', unlocked: false, Icon: IconMoon     },
  { id: 'big',    title: 'Big Gulp',       desc: 'Log 1L in a single entry',    unlocked: false, Icon: IconWave     },
];

export default function BadgesScreen({ navigation }: Props) {
  const { state } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const unlocked = BADGES.filter(b => b.unlocked).length;

  return (
    <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backBtn, { backgroundColor: T.surface }]}
          >
            <IconChevron size={18} color={T.fg} dir="left" />
          </TouchableOpacity>
          <Text style={[styles.title, { color: T.fg }]}>Achievements</Text>
        </View>

        {/* Progress strip */}
        <View style={styles.progressPad}>
          <View style={[styles.progressCard, { backgroundColor: T.surface }]}>
            <View style={styles.progressLeft}>
              <Text style={[styles.progressNum, { color: T.fg }]}>
                {unlocked}
                <Text style={[styles.progressTotal, { color: T.fgSoft }]}> / {BADGES.length}</Text>
              </Text>
              <Text style={[styles.progressLabel, { color: T.fg }]}>Badges earned</Text>
              <View style={[styles.progressTrack, { backgroundColor: T.accentSoft }]}>
                <View style={[styles.progressFill, {
                  width: `${(unlocked / BADGES.length) * 100}%`,
                  backgroundColor: T.accent,
                }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Badge grid */}
        <View style={styles.grid}>
          {BADGES.map(badge => {
            const { Icon } = badge;
            const iconColor = badge.unlocked ? T.accent : T.dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)';
            const iconBg = badge.unlocked
              ? `${T.accent}15`
              : T.dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';

            return (
              <View
                key={badge.id}
                style={[styles.badgeCard, { backgroundColor: T.surface, opacity: badge.unlocked ? 1 : 0.78 }]}
              >
                <View style={[styles.badgeIconWrap, { backgroundColor: iconBg }]}>
                  <Icon size={36} color={iconColor} filled={badge.unlocked} />
                  {!badge.unlocked && (
                    <View style={[styles.lockPip, { backgroundColor: T.bg, borderColor: T.surface }]}>
                      <IconLock size={11} color={T.fgSoft} />
                    </View>
                  )}
                </View>
                <View style={styles.badgeText}>
                  <Text style={[styles.badgeTitle, { color: T.fg }]}>{badge.title}</Text>
                  <Text style={[styles.badgeDesc, { color: T.fgSoft }]}>{badge.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 20, paddingBottom: 0 },
  backBtn: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.44 },
  progressPad: { padding: 20, paddingBottom: 8 },
  progressCard: { borderRadius: 20, padding: 18, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 16 },
  progressLeft: { flex: 1 },
  progressNum: { fontSize: 36, fontWeight: '700', letterSpacing: -1.08, fontVariant: ['tabular-nums'] },
  progressTotal: { fontSize: 20 },
  progressLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  progressTrack: { height: 6, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  grid: { padding: 20, paddingTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: {
    width: '47.5%', borderRadius: 18, padding: 16,
    alignItems: 'flex-start', gap: 10,
  },
  badgeIconWrap: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  lockPip: {
    position: 'absolute', bottom: -4, right: -4,
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2,
  },
  badgeText: { minHeight: 50 },
  badgeTitle: { fontSize: 14, fontWeight: '700', letterSpacing: -0.14, marginBottom: 2 },
  badgeDesc: { fontSize: 11.5, lineHeight: 17 },
});
