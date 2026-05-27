import React, { createContext, useContext, useState, useCallback } from 'react';
import { nowLabel } from '../utils/formatters';
import type { Units } from '../utils/formatters';

export interface WaterEntry {
  id: number;
  ml: number;
  time: string;
}

interface AppState {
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
}

interface AppActions {
  addEntry: (ml: number) => void;
  removeEntry: (id: number) => void;
  setReminders: (on: boolean) => void;
  setUnits: (u: Units) => void;
  setDark: (v: boolean) => void;
  setAccent: (v: string) => void;
  setProgressStyle: (v: 'ring' | 'bottle') => void;
  openCustomSheet: () => void;
  closeCustomSheet: () => void;
}

const AppContext = createContext<{ state: AppState; actions: AppActions } | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [intakeMl, setIntakeMl] = useState(1500);
  const [entries, setEntries] = useState<WaterEntry[]>([
    { id: 1, ml: 500, time: '7:30 AM' },
    { id: 2, ml: 250, time: '9:15 AM' },
    { id: 3, ml: 500, time: '10:45 AM' },
    { id: 4, ml: 250, time: '12:20 PM' },
  ]);
  const [remindersOn, setReminders] = useState(true);
  const [reminderInterval, setReminderInterval] = useState(60);
  const [startHour, setStartHour] = useState(8);
  const [endHour, setEndHour] = useState(22);
  const [customSheetOpen, setCustomSheetOpen] = useState(false);
  const [units, setUnitsState] = useState<Units>('ml');
  const [dark, setDarkState] = useState(false);
  const [accent, setAccentState] = useState('#2E86FF');
  const [progressStyle, setProgressStyleState] = useState<'ring' | 'bottle'>('ring');

  const addEntry = useCallback((ml: number) => {
    const now = new Date();
    const label = nowLabel(now.getHours(), now.getMinutes());
    setEntries(e => [{ id: Date.now(), ml, time: label }, ...e]);
    setIntakeMl(v => v + ml);
  }, []);

  const removeEntry = useCallback((id: number) => {
    setEntries(e => {
      const found = e.find(x => x.id === id);
      if (found) setIntakeMl(v => Math.max(0, v - found.ml));
      return e.filter(x => x.id !== id);
    });
  }, []);

  const state: AppState = {
    intakeMl, entries,
    goalMl: 2500, weightKg: 72,
    units, remindersOn, reminderInterval, startHour, endHour,
    customSheetOpen, dark, accent, progressStyle,
  };

  const actions: AppActions = {
    addEntry, removeEntry,
    setReminders,
    setUnits: setUnitsState,
    setDark: setDarkState,
    setAccent: setAccentState,
    setProgressStyle: setProgressStyleState,
    openCustomSheet: () => setCustomSheetOpen(true),
    closeCustomSheet: () => setCustomSheetOpen(false),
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
