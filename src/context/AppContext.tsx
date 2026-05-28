import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { nowLabel } from '../utils/formatters';
import type { Units } from '../utils/formatters';
import { supabase } from '../lib/supabase';

export interface WaterEntry {
  id: number;
  ml: number;
  time: string;
}

interface AppState {
  userId: string | null;
  intakeMl: number;
  entries: WaterEntry[];
  goalMl: number;
  weightKg: number;
  units: Units;
  remindersOn: boolean;
  reminderInterval: number;
  startHour: number;
  endHour: number;
  customSheetOpen: boolean;
  dark: boolean;
  accent: string;
  progressStyle: 'ring' | 'bottle';
  profileLoaded: boolean;
  onboarded: boolean;
}

interface AppActions {
  addEntry: (ml: number) => void;
  removeEntry: (id: number) => void;
  setWeightKg: (v: number) => void;
  setGoalMl: (v: number) => void;
  setReminders: (on: boolean) => void;
  setReminderInterval: (v: number) => void;
  setStartHour: (v: number) => void;
  setEndHour: (v: number) => void;
  setUnits: (u: Units) => void;
  setDark: (v: boolean) => void;
  setAccent: (v: string) => void;
  setProgressStyle: (v: 'ring' | 'bottle') => void;
  openCustomSheet: () => void;
  closeCustomSheet: () => void;
  setOnboarded: (v: boolean) => void;
}

const AppContext = createContext<{ state: AppState; actions: AppActions } | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [intakeMl, setIntakeMl] = useState(0);
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [goalMl, setGoalMlState] = useState(2500);
  const [weightKg, setWeightKgState] = useState(72);
  const [remindersOn, setRemindersState] = useState(true);
  const [reminderInterval, setReminderIntervalState] = useState(60);
  const [startHour, setStartHourState] = useState(8);
  const [endHour, setEndHourState] = useState(22);
  const [customSheetOpen, setCustomSheetOpen] = useState(false);
  const [units, setUnitsState] = useState<Units>('ml');
  const [dark, setDarkState] = useState(false);
  const [accent, setAccentState] = useState('#2E86FF');
  const [progressStyle, setProgressStyleState] = useState<'ring' | 'bottle'>('ring');
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [onboarded, setOnboardedState] = useState(false);

  const userIdRef = useRef<string | null>(null);

  const updateProfile = useCallback((updates: Record<string, unknown>) => {
    if (!userIdRef.current) return;
    supabase.from('profiles').update(updates).eq('id', userIdRef.current).then(() => {});
  }, []);

  const loadProfile = useCallback(async (uid: string) => {
    const [{ data }, onboardedVal] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).single(),
      AsyncStorage.getItem(`onboarded_${uid}`),
    ]);
    if (data) {
      setGoalMlState(data.goal_ml);
      setWeightKgState(data.weight_kg);
      setUnitsState(data.units as Units);
      setRemindersState(data.reminder_on);
      setReminderIntervalState(data.reminder_interval);
      setStartHourState(data.start_hour);
      setEndHourState(data.end_hour);
      setAccentState(data.accent);
      setDarkState(data.dark_mode);
      setProgressStyleState(data.progress_style as 'ring' | 'bottle');
    }
    setOnboardedState(onboardedVal === 'true');
    setProfileLoaded(true);
  }, []);

  const loadTodayEntries = useCallback(async (uid: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from('water_entries')
      .select('id, ml, logged_at')
      .eq('user_id', uid)
      .gte('logged_at', today.toISOString())
      .order('logged_at', { ascending: false });

    if (data) {
      const mapped: WaterEntry[] = data.map(e => {
        const d = new Date(e.logged_at);
        return { id: e.id as number, ml: e.ml, time: nowLabel(d.getHours(), d.getMinutes()) };
      });
      setEntries(mapped);
      setIntakeMl(mapped.reduce((sum, e) => sum + e.ml, 0));
    }
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      userIdRef.current = uid;
      if (uid) {
        await loadProfile(uid);
        await loadTodayEntries(uid);
      } else {
        setEntries([]);
        setIntakeMl(0);
        setGoalMlState(2500);
        setWeightKgState(72);
        setUnitsState('ml');
        setRemindersState(true);
        setReminderIntervalState(60);
        setStartHourState(8);
        setEndHourState(22);
        setAccentState('#2E86FF');
        setDarkState(false);
        setProgressStyleState('ring');
        setOnboardedState(false);
        setProfileLoaded(event === 'INITIAL_SESSION');
      }
    });

    return () => subscription.unsubscribe();
  }, [loadProfile, loadTodayEntries]);

  const addEntry = useCallback((ml: number) => {
    const now = new Date();
    const label = nowLabel(now.getHours(), now.getMinutes());
    const tempId = Date.now();
    setEntries(e => [{ id: tempId, ml, time: label }, ...e]);
    setIntakeMl(v => v + ml);

    if (userIdRef.current) {
      supabase
        .from('water_entries')
        .insert({ user_id: userIdRef.current, ml })
        .select('id')
        .single()
        .then(({ data }) => {
          if (data) {
            setEntries(e => e.map(entry =>
              entry.id === tempId ? { ...entry, id: data.id as number } : entry
            ));
          }
        });
    }
  }, []);

  const removeEntry = useCallback((id: number) => {
    setEntries(e => {
      const found = e.find(x => x.id === id);
      if (found) setIntakeMl(v => Math.max(0, v - found.ml));
      return e.filter(x => x.id !== id);
    });
    if (userIdRef.current) {
      supabase.from('water_entries').delete().eq('id', id).eq('user_id', userIdRef.current).then(() => {});
    }
  }, []);

  const setWeightKg = useCallback((v: number) => {
    setWeightKgState(v);
    updateProfile({ weight_kg: v });
  }, [updateProfile]);

  const setGoalMl = useCallback((v: number) => {
    setGoalMlState(v);
    updateProfile({ goal_ml: v });
  }, [updateProfile]);

  const setReminders = useCallback((on: boolean) => {
    setRemindersState(on);
    updateProfile({ reminder_on: on });
  }, [updateProfile]);

  const setReminderInterval = useCallback((v: number) => {
    setReminderIntervalState(v);
    updateProfile({ reminder_interval: v });
  }, [updateProfile]);

  const setStartHour = useCallback((v: number) => {
    setStartHourState(v);
    updateProfile({ start_hour: v });
  }, [updateProfile]);

  const setEndHour = useCallback((v: number) => {
    setEndHourState(v);
    updateProfile({ end_hour: v });
  }, [updateProfile]);

  const setUnits = useCallback((u: Units) => {
    setUnitsState(u);
    updateProfile({ units: u });
  }, [updateProfile]);

  const setDark = useCallback((v: boolean) => {
    setDarkState(v);
    updateProfile({ dark_mode: v });
  }, [updateProfile]);

  const setAccent = useCallback((v: string) => {
    setAccentState(v);
    updateProfile({ accent: v });
  }, [updateProfile]);

  const setProgressStyle = useCallback((v: 'ring' | 'bottle') => {
    setProgressStyleState(v);
    updateProfile({ progress_style: v });
  }, [updateProfile]);

  const setOnboarded = useCallback((v: boolean) => {
    setOnboardedState(v);
    if (userIdRef.current) {
      AsyncStorage.setItem(`onboarded_${userIdRef.current}`, v ? 'true' : 'false').catch(() => {});
    }
  }, []);

  const state: AppState = {
    userId,
    intakeMl, entries, goalMl, weightKg,
    units, remindersOn, reminderInterval, startHour, endHour,
    customSheetOpen, dark, accent, progressStyle, profileLoaded, onboarded,
  };

  const actions: AppActions = {
    addEntry, removeEntry,
    setWeightKg, setGoalMl,
    setReminders, setReminderInterval, setStartHour, setEndHour,
    setUnits, setDark, setAccent, setProgressStyle,
    openCustomSheet: () => setCustomSheetOpen(true),
    closeCustomSheet: () => setCustomSheetOpen(false),
    setOnboarded,
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
