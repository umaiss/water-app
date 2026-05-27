import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { makeTheme, ACCENT_OPTIONS } from '../../theme';
import { goalDisplay, goalUnit } from '../../utils/formatters';
import type { SettingsStackParamList } from '../../navigation/AppNavigator';
import { IconChevron, IconPencil } from '../../components/Icons';

type SettingsNav = NativeStackNavigationProp<SettingsStackParamList>;

function ToggleRow({ on, onChange, T }: { on: boolean; onChange: (v: boolean) => void; T: ReturnType<typeof makeTheme> }) {
  return (
    <View style={[
      styles.toggle,
      { backgroundColor: on ? T.accent : T.dark ? 'rgba(255,255,255,0.18)' : '#D9DBE0' },
    ]}>
      <View style={[styles.toggleThumb, { left: on ? 20 : 2 }]} />
    </View>
  );
}

function Row({ label, value, onPress, control, isLast, T }: {
  label: string; value?: string; onPress?: () => void; control?: React.ReactNode; isLast?: boolean; T: ReturnType<typeof makeTheme>;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress && !control}
      style={[styles.row, { borderBottomWidth: isLast ? 0 : 1, borderColor: T.line }]}
    >
      <Text style={[styles.rowLabel, { color: T.fg }]}>{label}</Text>
      {value && <Text style={[styles.rowValue, { color: T.fgSoft }]}>{value}</Text>}
      {control}
      {!control && onPress && <IconChevron size={16} color={T.fgSoft} dir="right" />}
    </TouchableOpacity>
  );
}

function Section({ label, children, T }: { label: string; children: React.ReactNode; T: ReturnType<typeof makeTheme> }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: T.fgSoft }]}>{label}</Text>
      <View style={[styles.sectionContent, { backgroundColor: T.surface }]}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const { state, actions } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const settingsNav = useNavigation<SettingsNav>();
  const { signOut } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top + 4 }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: T.fg }]}>Settings</Text>

        {/* Profile card */}
        <View style={styles.profilePad}>
          <View style={[styles.profileCard, { backgroundColor: T.surface }]}>
            <View style={[styles.avatar, { backgroundColor: T.accent }]}>
              <Text style={styles.avatarLetter}>A</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: T.fg }]}>Alex Rivera</Text>
              <Text style={[styles.profileMeta, { color: T.fgSoft }]}>
                {Math.round(state.weightKg)} kg · Goal {goalDisplay(state.goalMl, state.units)}{goalUnit(state.units)}/day
              </Text>
            </View>
            <TouchableOpacity style={[styles.editBtn, { backgroundColor: T.bg }]}>
              <IconPencil size={16} color={T.fg} />
            </TouchableOpacity>
          </View>
        </View>

        <Section label="Hydration" T={T}>
          <Row T={T} label="Daily goal" value={`${goalDisplay(state.goalMl, state.units)} ${goalUnit(state.units)}`} onPress={() => {}} />
          <Row T={T} label="Units" value={state.units === 'oz' ? 'fl oz' : 'ml / L'}
            onPress={() => actions.setUnits(state.units === 'oz' ? 'ml' : 'oz')} />
          <Row T={T} label="Achievements" value="3 of 8" onPress={() => settingsNav.navigate('Badges')} isLast />
        </Section>

        <Section label="Reminders" T={T}>
          <Row T={T} label="Reminders on"
            control={
              <TouchableOpacity
                onPress={() => actions.setReminders(!state.remindersOn)}
                style={[styles.toggle, { backgroundColor: state.remindersOn ? T.accent : T.dark ? 'rgba(255,255,255,0.18)' : '#D9DBE0' }]}
              >
                <View style={[styles.toggleThumb, { left: state.remindersOn ? 20 : 2 }]} />
              </TouchableOpacity>
            }
          />
          <Row T={T} label="Interval"
            value={state.reminderInterval >= 60 ? `Every ${state.reminderInterval / 60}h` : `Every ${state.reminderInterval}m`}
            onPress={() => {}}
          />
          <Row T={T} label="Active hours"
            value={`${state.startHour}:00 – ${state.endHour}:00`}
            onPress={() => {}} isLast
          />
        </Section>

        <Section label="Appearance" T={T}>
          <Row T={T} label="Dark mode"
            control={
              <TouchableOpacity
                onPress={() => actions.setDark(!state.dark)}
                style={[styles.toggle, { backgroundColor: state.dark ? T.accent : '#D9DBE0' }]}
              >
                <View style={[styles.toggleThumb, { left: state.dark ? 20 : 2 }]} />
              </TouchableOpacity>
            }
            isLast
          />
        </Section>

        {/* Accent colors */}
        <Section label="Accent Color" T={T}>
          <View style={[styles.accentRow]}>
            {ACCENT_OPTIONS.map(color => (
              <TouchableOpacity
                key={color}
                onPress={() => actions.setAccent(color)}
                style={[
                  styles.accentSwatch,
                  { backgroundColor: color },
                  state.accent === color && styles.accentSwatchActive,
                ]}
              />
            ))}
          </View>
        </Section>

        <Section label="About" T={T}>
          <Row T={T} label="Help & FAQ" onPress={() => {}} />
          <Row T={T} label="Rate Drink Water" onPress={() => {}} />
          <Row T={T} label="Privacy policy" onPress={() => {}} isLast />
        </Section>

        <View style={styles.signOutPad}>
          <TouchableOpacity
            onPress={signOut}
            style={[styles.signOutBtn, { backgroundColor: T.surface }]}
          >
            <Text style={[styles.signOutLabel, { color: '#E25C5C' }]}>Sign out</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.version, { color: T.fgSoft }]}>Drink Water · v1.0.0 (free)</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.56, paddingHorizontal: 20, paddingBottom: 16 },
  profilePad: { paddingHorizontal: 16, paddingBottom: 20 },
  profileCard: { borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { fontSize: 22, fontWeight: '700', color: '#fff', letterSpacing: -0.44 },
  profileName: { fontSize: 17, fontWeight: '700', letterSpacing: -0.255 },
  profileMeta: { fontSize: 13, marginTop: 2, fontVariant: ['tabular-nums'] },
  editBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 11, fontWeight: '600', letterSpacing: 0.88, textTransform: 'uppercase',
    paddingHorizontal: 20, paddingBottom: 8,
  },
  sectionContent: { marginHorizontal: 16, borderRadius: 16, overflow: 'hidden' },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingVertical: 14, minHeight: 56,
  },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '500', letterSpacing: -0.15 },
  rowValue: { fontSize: 14, marginRight: 4, fontVariant: ['tabular-nums'] },
  toggle: {
    width: 44, height: 26, borderRadius: 999, position: 'relative',
  },
  toggleThumb: {
    position: 'absolute', top: 2, width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2, shadowRadius: 3, elevation: 2,
  },
  accentRow: { flexDirection: 'row', gap: 10, padding: 14 },
  accentSwatch: { width: 36, height: 36, borderRadius: 18 },
  accentSwatchActive: {
    borderWidth: 3, borderColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 4, elevation: 3,
  },
  version: { textAlign: 'center', fontSize: 12, paddingBottom: 24 },
  signOutPad: { paddingHorizontal: 16, marginBottom: 20 },
  signOutBtn: {
    height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  signOutLabel: { fontSize: 15, fontWeight: '600' },
});
