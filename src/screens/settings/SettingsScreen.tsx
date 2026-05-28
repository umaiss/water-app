import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { makeTheme, ACCENT_OPTIONS } from '../../theme';
import { goalDisplay, goalUnit, formatHour } from '../../utils/formatters';
import type { SettingsStackParamList } from '../../navigation/AppNavigator';
import { IconChevron, IconPencil, IconPlus, IconMinus, IconDroplet } from '../../components/Icons';

type SettingsNav = NativeStackNavigationProp<SettingsStackParamList>;
type T = ReturnType<typeof makeTheme>;

// ─── Reusable sub-components ─────────────────────────────────────────────────

function Row({ label, value, onPress, control, isLast, theme }: {
  label: string; value?: string; onPress?: () => void;
  control?: React.ReactNode; isLast?: boolean; theme: T;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress && !control}
      activeOpacity={onPress ? 0.6 : 1}
      style={[styles.row, { borderBottomWidth: isLast ? 0 : 1, borderColor: theme.line }]}
    >
      <Text style={[styles.rowLabel, { color: theme.fg }]}>{label}</Text>
      {value !== undefined && <Text style={[styles.rowValue, { color: theme.fgSoft }]}>{value}</Text>}
      {control}
      {!control && onPress && <IconChevron size={16} color={theme.fgSoft} dir="right" />}
    </TouchableOpacity>
  );
}

function Section({ label, children, theme }: { label: string; children: React.ReactNode; theme: T }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: theme.fgSoft }]}>{label}</Text>
      <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>{children}</View>
    </View>
  );
}

function Toggle({ on, onToggle, theme }: { on: boolean; onToggle: () => void; theme: T }) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      style={[styles.toggle, { backgroundColor: on ? theme.accent : theme.dark ? 'rgba(255,255,255,0.18)' : '#D9DBE0' }]}
    >
      <View style={[styles.toggleThumb, { left: on ? 20 : 2 }]} />
    </TouchableOpacity>
  );
}

function SheetHandle({ theme }: { theme: T }) {
  return <View style={[styles.handle, { backgroundColor: theme.line2 ?? theme.line }]} />;
}

function SheetHeader({ title, onClose, theme }: { title: string; onClose: () => void; theme: T }) {
  return (
    <View style={styles.sheetHeader}>
      <Text style={[styles.sheetTitle, { color: theme.fg }]}>{title}</Text>
      <TouchableOpacity onPress={onClose} style={[styles.sheetClose, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sheetCloseTxt, { color: theme.fgSoft }]}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

function HoursChip({ label, value, onChange, theme }: {
  label: string; value: number; onChange: (v: number) => void; theme: T;
}) {
  return (
    <View style={[styles.timeChip, { backgroundColor: theme.bg }]}>
      <Text style={[styles.timeChipLabel, { color: theme.fgSoft }]}>{label}</Text>
      <Text style={[styles.timeChipValue, { color: theme.fg }]}>{formatHour(value)}</Text>
      <View style={styles.timeChipArrows}>
        <TouchableOpacity onPress={() => onChange(Math.min(23, value + 1))}>
          <IconChevron size={14} color={theme.fgSoft} dir="up" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onChange(Math.max(0, value - 1))}>
          <IconChevron size={14} color={theme.fgSoft} dir="down" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────

const INTERVALS = [30, 60, 90, 120];

export default function SettingsScreen() {
  const { state, actions } = useApp();
  const { user, signOut } = useAuth();
  const theme = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const settingsNav = useNavigation<SettingsNav>();

  // Modal visibility
  const [goalOpen, setGoalOpen] = useState(false);
  const [intervalOpen, setIntervalOpen] = useState(false);
  const [hoursOpen, setHoursOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Draft state (initialised when modal opens)
  const [draftGoal, setDraftGoal] = useState(state.goalMl);
  const [draftInterval, setDraftInterval] = useState(state.reminderInterval);
  const [draftStart, setDraftStart] = useState(state.startHour);
  const [draftEnd, setDraftEnd] = useState(state.endHour);
  const [draftWeight, setDraftWeight] = useState(state.weightKg);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');

  const openGoal = () => { setDraftGoal(state.goalMl); setGoalOpen(true); };
  const openInterval = () => { setDraftInterval(state.reminderInterval); setIntervalOpen(true); };
  const openHours = () => { setDraftStart(state.startHour); setDraftEnd(state.endHour); setHoursOpen(true); };
  const openProfile = () => { setDraftWeight(state.weightKg); setWeightUnit('kg'); setProfileOpen(true); };

  const displayWeight = weightUnit === 'kg'
    ? Math.round(draftWeight)
    : Math.round(draftWeight * 2.20462);

  const adjustWeight = (delta: number) => {
    const deltaKg = weightUnit === 'lbs' ? delta / 2.20462 : delta;
    setDraftWeight(prev => Math.round(Math.max(30, Math.min(200, prev + deltaKg)) * 10) / 10);
  };

  const draftGoalLabel = state.units === 'oz'
    ? `${Math.round(draftGoal / 29.5735)} fl oz`
    : draftGoal >= 1000 ? `${(draftGoal / 1000).toFixed(1)} L` : `${draftGoal} ml`;

  const remindersPerDay = Math.max(0, Math.round((draftEnd - draftStart) * 60 / state.reminderInterval));
  const avatarLetter = (user?.email?.[0] ?? 'U').toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: insets.top + 4 }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.fg }]}>Settings</Text>

        {/* Profile card */}
        <View style={styles.profilePad}>
          <View style={[styles.profileCard, { backgroundColor: theme.surface }]}>
            <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
              <Text style={styles.avatarLetter}>{avatarLetter}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: theme.fg }]} numberOfLines={1}>
                {user?.email ?? '—'}
              </Text>
              <Text style={[styles.profileMeta, { color: theme.fgSoft }]}>
                {Math.round(state.weightKg)} kg · Goal {goalDisplay(state.goalMl, state.units)}{goalUnit(state.units)}/day
              </Text>
            </View>
            <TouchableOpacity onPress={openProfile} style={[styles.editBtn, { backgroundColor: theme.bg }]}>
              <IconPencil size={16} color={theme.fg} />
            </TouchableOpacity>
          </View>
        </View>

        <Section label="Hydration" theme={theme}>
          <Row theme={theme} label="Daily goal"
            value={`${goalDisplay(state.goalMl, state.units)} ${goalUnit(state.units)}`}
            onPress={openGoal}
          />
          <Row theme={theme} label="Units"
            value={state.units === 'oz' ? 'fl oz' : 'ml / L'}
            onPress={() => actions.setUnits(state.units === 'oz' ? 'ml' : 'oz')}
          />
          <Row theme={theme} label="Achievements" value="3 of 8"
            onPress={() => settingsNav.navigate('Badges')} isLast
          />
        </Section>

        <Section label="Reminders" theme={theme}>
          <Row theme={theme} label="Reminders on"
            control={<Toggle on={state.remindersOn} onToggle={() => actions.setReminders(!state.remindersOn)} theme={theme} />}
          />
          <Row theme={theme} label="Interval"
            value={state.reminderInterval >= 60 ? `Every ${state.reminderInterval / 60}h` : `Every ${state.reminderInterval}m`}
            onPress={openInterval}
          />
          <Row theme={theme} label="Active hours"
            value={`${formatHour(state.startHour)} – ${formatHour(state.endHour)}`}
            onPress={openHours} isLast
          />
        </Section>

        <Section label="Appearance" theme={theme}>
          <Row theme={theme} label="Dark mode"
            control={<Toggle on={state.dark} onToggle={() => actions.setDark(!state.dark)} theme={theme} />}
          />
          <Row theme={theme} label="Progress style"
            value={state.progressStyle === 'ring' ? 'Ring' : 'Bottle'}
            onPress={() => actions.setProgressStyle(state.progressStyle === 'ring' ? 'bottle' : 'ring')}
            isLast
          />
        </Section>

        <Section label="Accent Color" theme={theme}>
          <View style={styles.accentRow}>
            {ACCENT_OPTIONS.map(color => (
              <TouchableOpacity
                key={color}
                onPress={() => actions.setAccent(color)}
                style={[styles.accentSwatch, { backgroundColor: color }, state.accent === color && styles.accentSwatchActive]}
              />
            ))}
          </View>
        </Section>

        <Section label="About" theme={theme}>
          <Row theme={theme} label="Help & FAQ" onPress={() => {}} />
          <Row theme={theme} label="Rate Drink Water" onPress={() => {}} />
          <Row theme={theme} label="Privacy policy" onPress={() => {}} isLast />
        </Section>

        <View style={styles.signOutPad}>
          <TouchableOpacity onPress={signOut} style={[styles.signOutBtn, { backgroundColor: theme.surface }]}>
            <Text style={[styles.signOutLabel, { color: '#E25C5C' }]}>Sign out</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.version, { color: theme.fgSoft }]}>Drink Water · v1.0.0</Text>
      </ScrollView>

      {/* ── Daily Goal Sheet ─────────────────────────── */}
      <Modal visible={goalOpen} animationType="slide" transparent onRequestClose={() => setGoalOpen(false)}>
        <View style={styles.overlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setGoalOpen(false)} activeOpacity={1} />
          <View style={[styles.sheet, { backgroundColor: theme.bg, paddingBottom: insets.bottom + 24 }]}>
            <SheetHandle theme={theme} />
            <SheetHeader title="Daily goal" onClose={() => setGoalOpen(false)} theme={theme} />
            <Text style={[styles.sheetSub, { color: theme.fgSoft }]}>Set how much water you want to drink each day.</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                onPress={() => setDraftGoal(g => Math.max(500, g - 250))}
                style={[styles.stepBtn, { backgroundColor: theme.surface }]}
              >
                <IconMinus size={22} color={theme.fg} />
              </TouchableOpacity>
              <View style={styles.stepValue}>
                <Text style={[styles.stepNum, { color: theme.fg }]}>{draftGoalLabel}</Text>
                <Text style={[styles.stepUnit, { color: theme.fgSoft }]}>per day</Text>
              </View>
              <TouchableOpacity
                onPress={() => setDraftGoal(g => Math.min(6000, g + 250))}
                style={[styles.stepBtn, { backgroundColor: theme.accent }]}
              >
                <IconPlus size={22} color="#fff" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => { actions.setGoalMl(draftGoal); setGoalOpen(false); }}
              style={[styles.saveBtn, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.saveBtnLabel}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Reminder Interval Sheet ──────────────────── */}
      <Modal visible={intervalOpen} animationType="slide" transparent onRequestClose={() => setIntervalOpen(false)}>
        <View style={styles.overlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setIntervalOpen(false)} activeOpacity={1} />
          <View style={[styles.sheet, { backgroundColor: theme.bg, paddingBottom: insets.bottom + 24 }]}>
            <SheetHandle theme={theme} />
            <SheetHeader title="Reminder interval" onClose={() => setIntervalOpen(false)} theme={theme} />
            <Text style={[styles.sheetSub, { color: theme.fgSoft }]}>How often should we remind you to drink?</Text>
            <View style={styles.intervalGrid}>
              {INTERVALS.map(m => (
                <TouchableOpacity
                  key={m}
                  onPress={() => { actions.setReminderInterval(m); setIntervalOpen(false); }}
                  style={[styles.intervalBtn, { backgroundColor: state.reminderInterval === m ? theme.accent : theme.surface }]}
                >
                  <Text style={[styles.intervalNum, { color: state.reminderInterval === m ? '#fff' : theme.fg }]}>
                    {m < 60 ? m : m / 60}
                  </Text>
                  <Text style={[styles.intervalUnit, { color: state.reminderInterval === m ? 'rgba(255,255,255,0.7)' : theme.fgSoft }]}>
                    {m < 60 ? 'min' : `hr${m > 60 ? 's' : ''}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Active Hours Sheet ───────────────────────── */}
      <Modal visible={hoursOpen} animationType="slide" transparent onRequestClose={() => setHoursOpen(false)}>
        <View style={styles.overlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setHoursOpen(false)} activeOpacity={1} />
          <View style={[styles.sheet, { backgroundColor: theme.bg, paddingBottom: insets.bottom + 24 }]}>
            <SheetHandle theme={theme} />
            <SheetHeader title="Active hours" onClose={() => setHoursOpen(false)} theme={theme} />
            <Text style={[styles.sheetSub, { color: theme.fgSoft }]}>We'll only remind you during these hours.</Text>
            <View style={[styles.hoursRow, { backgroundColor: theme.surface }]}>
              <HoursChip label="From" value={draftStart} onChange={setDraftStart} theme={theme} />
              <View style={[styles.hoursDivider, { backgroundColor: theme.line }]} />
              <HoursChip label="To" value={draftEnd} onChange={setDraftEnd} theme={theme} />
            </View>
            <Text style={[styles.remindersHint, { color: theme.fgSoft }]}>
              ≈ {remindersPerDay} reminder{remindersPerDay !== 1 ? 's' : ''} per day
            </Text>
            <TouchableOpacity
              onPress={() => { actions.setStartHour(draftStart); actions.setEndHour(draftEnd); setHoursOpen(false); }}
              style={[styles.saveBtn, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.saveBtnLabel}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Profile / Weight Sheet ───────────────────── */}
      <Modal visible={profileOpen} animationType="slide" transparent onRequestClose={() => setProfileOpen(false)}>
        <View style={styles.overlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setProfileOpen(false)} activeOpacity={1} />
          <View style={[styles.sheet, { backgroundColor: theme.bg, paddingBottom: insets.bottom + 24 }]}>
            <SheetHandle theme={theme} />
            <SheetHeader title="Edit profile" onClose={() => setProfileOpen(false)} theme={theme} />

            {/* Avatar + email */}
            <View style={styles.profileEditHeader}>
              <View style={[styles.profileEditAvatar, { backgroundColor: theme.accent }]}>
                <Text style={styles.profileEditAvatarLetter}>{avatarLetter}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.profileEditEmail, { color: theme.fg }]} numberOfLines={1}>
                  {user?.email ?? '—'}
                </Text>
                <Text style={[styles.profileEditHint, { color: theme.fgSoft }]}>Email · read-only</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={[styles.profileEditDivider, { backgroundColor: theme.line }]} />

            {/* Weight label */}
            <Text style={[styles.profileEditFieldLabel, { color: theme.fgSoft }]}>YOUR WEIGHT</Text>

            {/* Unit toggle */}
            <View style={[styles.unitToggle, { backgroundColor: theme.surface, alignSelf: 'center' }]}>
              {(['kg', 'lbs'] as const).map(u => (
                <TouchableOpacity
                  key={u}
                  onPress={() => setWeightUnit(u)}
                  style={[styles.unitBtn, { backgroundColor: weightUnit === u ? theme.accent : 'transparent' }]}
                >
                  <Text style={[styles.unitLabel, { color: weightUnit === u ? '#fff' : theme.fgSoft }]}>
                    {u.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Weight stepper */}
            <View style={styles.stepperRow}>
              <TouchableOpacity onPress={() => adjustWeight(-1)} style={[styles.stepBtn, { backgroundColor: theme.surface }]}>
                <IconMinus size={22} color={theme.fg} />
              </TouchableOpacity>
              <View style={styles.stepValue}>
                <Text style={[styles.stepNum, { color: theme.fg }]}>{displayWeight}</Text>
                <Text style={[styles.stepUnit, { color: theme.fgSoft }]}>{weightUnit === 'kg' ? 'kilograms' : 'pounds'}</Text>
              </View>
              <TouchableOpacity onPress={() => adjustWeight(1)} style={[styles.stepBtn, { backgroundColor: theme.accent }]}>
                <IconPlus size={22} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Recommended goal card */}
            <View style={[styles.recCard, { backgroundColor: theme.surface }]}>
              <View style={[styles.recIcon, { backgroundColor: theme.accentSoft }]}>
                <IconDroplet size={20} color={theme.accent} filled />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.recLabel, { color: theme.fgSoft }]}>Recommended daily goal</Text>
                <Text style={[styles.recValue, { color: theme.fg }]}>
                  {state.units === 'oz'
                    ? `${Math.round(Math.round(draftWeight * 33) / 29.5735)} fl oz`
                    : `${(Math.round(draftWeight * 33) / 1000).toFixed(1)} L`}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => {
                actions.setWeightKg(draftWeight);
                actions.setGoalMl(Math.round(draftWeight * 33));
                setProfileOpen(false);
              }}
              style={[styles.saveBtn, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.saveBtnLabel}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.56, paddingHorizontal: 20, paddingBottom: 16 },

  profilePad: { paddingHorizontal: 16, paddingBottom: 20 },
  profileCard: { borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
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
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14, minHeight: 56,
  },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '500', letterSpacing: -0.15 },
  rowValue: { fontSize: 14, marginRight: 4, fontVariant: ['tabular-nums'] },
  toggle: { width: 44, height: 26, borderRadius: 999, position: 'relative' },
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
  signOutBtn: { height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  signOutLabel: { fontSize: 15, fontWeight: '600' },

  // ── Modals ──
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 12, paddingHorizontal: 20 },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  sheetTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
  sheetClose: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  sheetCloseTxt: { fontSize: 15, fontWeight: '600' },
  sheetSub: { fontSize: 14, lineHeight: 20, marginBottom: 20 },

  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, paddingVertical: 16 },
  stepBtn: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  stepValue: { alignItems: 'center', minWidth: 140 },
  stepNum: { fontSize: 40, fontWeight: '600', letterSpacing: -1.2, lineHeight: 44, fontVariant: ['tabular-nums'] },
  stepUnit: { fontSize: 13, fontWeight: '500', marginTop: 4 },
  saveBtn: { height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  saveBtnLabel: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: -0.16 },

  intervalGrid: { flexDirection: 'row', gap: 10, paddingBottom: 8 },
  intervalBtn: { flex: 1, height: 68, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  intervalNum: { fontSize: 22, fontWeight: '700', letterSpacing: -0.44 },
  intervalUnit: { fontSize: 11, fontWeight: '500', marginTop: 2 },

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
  remindersHint: { fontSize: 12, paddingLeft: 4, marginTop: 10, marginBottom: 4 },

  unitToggle: { flexDirection: 'row', padding: 4, borderRadius: 999, marginBottom: 16 },
  unitBtn: { paddingHorizontal: 22, paddingVertical: 8, borderRadius: 999 },
  unitLabel: { fontSize: 14, fontWeight: '600' },

  profileEditHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  profileEditAvatar: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  profileEditAvatarLetter: { fontSize: 20, fontWeight: '700', color: '#fff' },
  profileEditEmail: { fontSize: 15, fontWeight: '600', letterSpacing: -0.15 },
  profileEditHint: { fontSize: 12, marginTop: 2 },
  profileEditDivider: { height: 1, marginBottom: 16 },
  profileEditFieldLabel: {
    fontSize: 11, fontWeight: '600', letterSpacing: 0.88,
    textTransform: 'uppercase', marginBottom: 12,
  },

  recCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16, marginTop: 4, marginBottom: 8 },
  recIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  recLabel: { fontSize: 12, fontWeight: '500', marginBottom: 2 },
  recValue: { fontSize: 20, fontWeight: '700', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
});
