# Supabase Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace all mock/local-only data with a real Supabase backend — auth, profile persistence, and water entry persistence.

**Architecture:** Add a Supabase client singleton and an AuthContext for session management. Refactor AppContext to load profile and today's water entries from Supabase on login, and fire-and-forget mutations for every state change. AppNavigator conditionally renders auth screens or the main app based on session state. New users land directly on the Home tab post-signup (onboarding screens remain in the codebase for future routing work but are not shown automatically in the MVP auth flow).

**Tech Stack:** `@supabase/supabase-js` v2, `@react-native-async-storage/async-storage` (session persistence), Supabase hosted on supabase.com (PostgreSQL + Auth)

---

## File Structure

**Create:**
- `src/lib/supabase.ts` — Supabase client singleton configured with AsyncStorage
- `src/context/AuthContext.tsx` — Session state management and signOut

**Modify:**
- `package.json` → two new runtime deps (installed via yarn)
- `App.tsx` → add AuthProvider around AppProvider
- `src/context/AppContext.tsx` → rewrite to load/persist via Supabase
- `src/navigation/AppNavigator.tsx` → read session, conditionally render auth or app screens
- `src/screens/auth/LoginScreen.tsx` → call `supabase.auth.signInWithPassword`, loading + error state
- `src/screens/auth/SignupScreen.tsx` → call `supabase.auth.signUp` + insert default profile row
- `src/screens/onboarding/WeightScreen.tsx` → save weight_kg and goal_ml via AppContext actions
- `src/screens/onboarding/RemindersScreen.tsx` → save reminder settings via AppContext actions
- `src/screens/settings/SettingsScreen.tsx` → add Sign Out button

---

### Task 1: Install packages

**Files:**
- Modify: `package.json` (via yarn)

- [ ] **Step 1: Install the two new packages**

```bash
yarn add @supabase/supabase-js @react-native-async-storage/async-storage
```

Expected: both packages appear in `node_modules/`, added to `package.json` dependencies.

- [ ] **Step 2: Install iOS pods for AsyncStorage (native module)**

```bash
cd ios && pod install && cd ..
```

Expected: pod install completes, `RNCAsyncStorage` pod installed.

- [ ] **Step 3: Rebuild the app to link native modules**

```bash
yarn ios
```

Expected: app launches with no new native module errors.

---

### Task 2: Create the Supabase database tables

This task runs in the Supabase dashboard SQL editor — no code files changed.

**Prerequisites:** Create a project at https://supabase.com if you don't have one.

- [ ] **Step 1: Open the SQL editor**

Go to your Supabase dashboard → SQL Editor → New query.

- [ ] **Step 2: Run the schema SQL**

```sql
-- User profile & settings
create table if not exists public.profiles (
  id                uuid references auth.users primary key,
  weight_kg         numeric not null default 72,
  goal_ml           integer not null default 2500,
  units             text not null default 'ml',
  reminder_on       boolean not null default true,
  reminder_interval integer not null default 60,
  start_hour        integer not null default 8,
  end_hour          integer not null default 22,
  accent            text not null default '#2E86FF',
  dark_mode         boolean not null default false,
  progress_style    text not null default 'ring',
  created_at        timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"   on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Water intake log
create table if not exists public.water_entries (
  id        bigint generated always as identity primary key,
  user_id   uuid references auth.users not null,
  ml        integer not null,
  logged_at timestamptz not null default now()
);

alter table public.water_entries enable row level security;

create policy "Users can view own entries"   on public.water_entries for select using (auth.uid() = user_id);
create policy "Users can insert own entries" on public.water_entries for insert with check (auth.uid() = user_id);
create policy "Users can delete own entries" on public.water_entries for delete using (auth.uid() = user_id);
```

Expected: "Success. No rows returned." — two tables created with RLS policies.

---

### Task 3: Create the Supabase client singleton

**Files:**
- Create: `src/lib/supabase.ts`

- [ ] **Step 1: Get your project credentials**

Supabase dashboard → Settings → API. Copy:
- **Project URL** (e.g. `https://abcdefghij.supabase.co`)
- **anon / public key** (long JWT)

- [ ] **Step 2: Create `src/lib/supabase.ts`**

```typescript
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

Replace `YOUR_PROJECT_REF` and `YOUR_ANON_KEY` with the values from Step 1.

- [ ] **Step 3: Commit**

```bash
git add src/lib/supabase.ts
git commit -m "feat: add Supabase client singleton"
```

---

### Task 4: Create AuthContext

**Files:**
- Create: `src/context/AuthContext.tsx`

- [ ] **Step 1: Create `src/context/AuthContext.tsx`**

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/context/AuthContext.tsx
git commit -m "feat: add AuthContext for session management"
```

---

### Task 5: Update App.tsx to wrap with AuthProvider

**Files:**
- Modify: `App.tsx`

- [ ] **Step 1: Replace App.tsx contents**

```typescript
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppProvider>
          <AppNavigator />
        </AppProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add App.tsx
git commit -m "feat: add AuthProvider to app root"
```

---

### Task 6: Refactor AppContext to load and persist from Supabase

This is the largest change. AppContext subscribes to auth state changes, loads profile + today's entries when a user signs in, and clears state on sign out. All setting mutations fire-and-forget a Supabase update alongside the local state change.

**Files:**
- Modify: `src/context/AppContext.tsx`

- [ ] **Step 1: Replace `src/context/AppContext.tsx` entirely**

```typescript
import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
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

  const userIdRef = useRef<string | null>(null);

  const updateProfile = useCallback((updates: Record<string, unknown>) => {
    if (!userIdRef.current) return;
    supabase.from('profiles').update(updates).eq('id', userIdRef.current);
  }, []);

  const loadProfile = useCallback(async (uid: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single();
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
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      userIdRef.current = uid;
      if (uid) {
        await loadProfile(uid);
        await loadTodayEntries(uid);
      } else {
        setProfileLoaded(true);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      userIdRef.current = uid;
      if (uid) {
        await loadProfile(uid);
        await loadTodayEntries(uid);
      } else {
        setEntries([]);
        setIntakeMl(0);
        setProfileLoaded(false);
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
      supabase.from('water_entries').delete().eq('id', id).eq('user_id', userIdRef.current);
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

  const state: AppState = {
    userId,
    intakeMl, entries, goalMl, weightKg,
    units, remindersOn, reminderInterval, startHour, endHour,
    customSheetOpen, dark, accent, progressStyle, profileLoaded,
  };

  const actions: AppActions = {
    addEntry, removeEntry,
    setWeightKg, setGoalMl,
    setReminders, setReminderInterval, setStartHour, setEndHour,
    setUnits, setDark, setAccent, setProgressStyle,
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
```

- [ ] **Step 2: Commit**

```bash
git add src/context/AppContext.tsx
git commit -m "feat: refactor AppContext to load and persist data from Supabase"
```

---

### Task 7: Update AppNavigator for auth gating

`AppNavigator` reads `session` and `loading` from `AuthContext`. While loading, it shows a spinner. When `session == null`, it renders the auth+onboarding screens. When session exists, it renders only the `Main` tab navigator.

**Files:**
- Modify: `src/navigation/AppNavigator.tsx`

- [ ] **Step 1: Replace `src/navigation/AppNavigator.tsx`**

```typescript
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { makeTheme } from '../theme';
import { IconHome, IconChart, IconGear } from '../components/Icons';

import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import WeightScreen from '../screens/onboarding/WeightScreen';
import RemindersScreen from '../screens/onboarding/RemindersScreen';
import HomeScreen from '../screens/home/HomeScreen';
import HistoryScreen from '../screens/history/HistoryScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import BadgesScreen from '../screens/badges/BadgesScreen';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  OnbWelcome: undefined;
  OnbWeight: undefined;
  OnbReminders: undefined;
  Main: undefined;
};

export type SettingsStackParamList = {
  SettingsMain: undefined;
  Badges: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  SettingsStack: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function SettingsStackNavigator() {
  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStack.Screen name="SettingsMain" component={SettingsScreen} />
      <SettingsStack.Screen
        name="Badges"
        component={BadgesScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </SettingsStack.Navigator>
  );
}

function MainTabNavigator() {
  const { state } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={({ state: tabState, navigation }) => {
        const items = [
          { id: 'Home', label: 'Home', Icon: IconHome },
          { id: 'History', label: 'History', Icon: IconChart },
          { id: 'SettingsStack', label: 'Settings', Icon: IconGear },
        ];
        const activeIndex = tabState.index;
        return (
          <View style={[
            styles.tabBar,
            { backgroundColor: T.bg, borderTopColor: T.line, paddingBottom: insets.bottom || 6 },
          ]}>
            {items.map(({ id, label, Icon }, i) => {
              const active = activeIndex === i;
              return (
                <TouchableOpacity
                  key={id}
                  onPress={() => navigation.navigate(id as never)}
                  style={styles.tabItem}
                >
                  <Icon size={24} color={active ? T.accent : T.fgSoft} filled={active} />
                  <Text style={[styles.tabLabel, { color: active ? T.accent : T.fgSoft }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="SettingsStack" component={SettingsStackNavigator} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFBFC' }}>
        <ActivityIndicator size="large" color="#2E86FF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }}>
        {session == null ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="OnbWelcome" component={WelcomeScreen} options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="OnbWeight" component={WeightScreen} options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="OnbReminders" component={RemindersScreen} options={{ animation: 'slide_from_right' }} />
          </>
        ) : (
          <Stack.Screen name="Main" component={MainTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 6,
    paddingHorizontal: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
```

- [ ] **Step 2: Commit**

```bash
git add src/navigation/AppNavigator.tsx
git commit -m "feat: add auth gate to AppNavigator — renders auth or main based on session"
```

---

### Task 8: Wire LoginScreen to real auth

Add loading state and call `supabase.auth.signInWithPassword`. On success, `AuthContext` picks up the new session and AppNavigator automatically switches to Main. On error, show an Alert.

**Files:**
- Modify: `src/screens/auth/LoginScreen.tsx`

- [ ] **Step 1: Replace `src/screens/auth/LoginScreen.tsx`**

```typescript
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path } from 'react-native-svg';

import { useApp } from '../../context/AppContext';
import { makeTheme } from '../../theme';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { IconDroplet, IconMail, IconKeyhole } from '../../components/Icons';
import TextField from '../../components/TextField';
import { supabase } from '../../lib/supabase';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

function SocialButton({ children, label, T }: { children: React.ReactNode; label: string; T: ReturnType<typeof makeTheme> }) {
  return (
    <TouchableOpacity style={[styles.socialBtn, { backgroundColor: T.surface, borderColor: T.line }]}>
      {children}
      <Text style={[styles.socialLabel, { color: T.fg }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function LoginScreen({ navigation }: Props) {
  const { state } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      Alert.alert('Login failed', error.message);
    }
    // On success: AuthContext session updates → AppNavigator switches to Main automatically
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top + 16 }]}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={[styles.appIcon, { backgroundColor: T.accent }]}>
            <IconDroplet size={28} color="#fff" filled />
          </View>

          <Text style={[styles.title, { color: T.fg }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: T.fgSoft }]}>Sign in to keep your streak alive 🔥</Text>

          <View style={styles.form}>
            <TextField
              T={T} label="Email" value={email} onChange={setEmail}
              placeholder="you@example.com" keyboardType="email-address"
              icon={<IconMail size={18} color={T.fgSoft} />}
            />
            <TextField
              T={T} label="Password" value={password} onChange={setPassword}
              placeholder="••••••••" secureTextEntry={!showPw}
              icon={<IconKeyhole size={18} color={T.fgSoft} />}
              trailing={
                <TouchableOpacity onPress={() => setShowPw(s => !s)}>
                  <Text style={[styles.showHide, { color: T.fgSoft }]}>{showPw ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              }
            />

            <View style={styles.forgotRow}>
              <TouchableOpacity>
                <Text style={[styles.forgot, { color: T.accent }]}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              style={[styles.cta, { backgroundColor: T.accent, opacity: loading ? 0.7 : 1 }]}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.ctaLabel}>Log in</Text>
              }
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={[styles.divider, { backgroundColor: T.line }]} />
              <Text style={[styles.dividerText, { color: T.fgSoft }]}>or continue with</Text>
              <View style={[styles.divider, { backgroundColor: T.line }]} />
            </View>

            <View style={styles.socialRow}>
              <SocialButton label="Apple" T={T}>
                <Svg width="18" height="18" viewBox="0 0 24 24" fill={T.fg}>
                  <Path d="M16.4 13.1c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.6.9-.8 0-1.9-.9-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 2.9 2.4 1.2 0 1.6-.7 3-.7 1.4 0 1.8.7 3 .7 1.2 0 2-1.2 2.8-2.4.9-1.4 1.2-2.7 1.2-2.7-.1 0-2.3-.9-2.3-3.5.1-2.2 1.8-3.2 1.9-3.3-1-1.5-2.7-1.7-3.3-1.7zm-2.5-4.6c.6-.8 1.1-1.9 1-3-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-.9 2.9 1-.1 2-.6 2.6-1.3z" />
                </Svg>
              </SocialButton>
              <SocialButton label="Google" T={T}>
                <Svg width="18" height="18" viewBox="0 0 24 24">
                  <Path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.3-1 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4" />
                  <Path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6C4.7 19.7 8.1 22 12 22z" fill="#34A853" />
                  <Path d="M6.4 13.9c-.2-.6-.3-1.3-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z" fill="#FBBC05" />
                  <Path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C16.9 2.9 14.7 2 12 2 8.1 2 4.7 4.3 3.1 7.5l3.3 2.6c.8-2.4 3-4.2 5.6-4.2z" fill="#EA4335" />
                </Svg>
              </SocialButton>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
          <Text style={[styles.footerText, { color: T.fgSoft }]}>
            Don't have an account?{' '}
            <Text onPress={() => navigation.replace('Signup')} style={[styles.footerLink, { color: T.accent }]}>
              Sign up
            </Text>
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 20 },
  appIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.56, marginBottom: 8, lineHeight: 31 },
  subtitle: { fontSize: 15, lineHeight: 22, marginBottom: 0 },
  form: { marginTop: 28 },
  showHide: { fontSize: 12, fontWeight: '600', paddingHorizontal: 4 },
  forgotRow: { alignItems: 'flex-end', marginTop: -4, marginBottom: 18 },
  forgot: { fontSize: 13, fontWeight: '600' },
  cta: { height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24 },
  ctaLabel: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: -0.16 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  divider: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: '500' },
  socialRow: { flexDirection: 'row', gap: 10 },
  socialBtn: { flex: 1, height: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1 },
  socialLabel: { fontSize: 14, fontWeight: '600', letterSpacing: -0.07 },
  footer: { paddingHorizontal: 24, alignItems: 'center' },
  footerText: { fontSize: 14 },
  footerLink: { fontWeight: '600' },
});
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/auth/LoginScreen.tsx
git commit -m "feat: wire LoginScreen to supabase.auth.signInWithPassword"
```

---

### Task 9: Wire SignupScreen to real auth

On submit: call `supabase.auth.signUp`, then insert a default profile row for the new user. `AuthContext` picks up the session → AppNavigator switches to Main automatically. New users land directly on Home tab (onboarding routing is future work).

**Files:**
- Modify: `src/screens/auth/SignupScreen.tsx`

- [ ] **Step 1: Replace `src/screens/auth/SignupScreen.tsx`**

```typescript
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path } from 'react-native-svg';

import { useApp } from '../../context/AppContext';
import { makeTheme } from '../../theme';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { IconDroplet, IconMail, IconKeyhole, IconUser, IconCheck } from '../../components/Icons';
import TextField from '../../components/TextField';
import { supabase } from '../../lib/supabase';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

function passwordStrength(pw: string): number {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) || /[^a-zA-Z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = ['', '#E25C5C', '#F0A742', '#7AC36A', '#1F8A5B'];

export default function SignupScreen({ navigation }: Props) {
  const { state } = useApp();
  const T = makeTheme(state.accent, state.dark);
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(password);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (!accepted) {
      Alert.alert('Terms required', 'Please accept the Terms and Privacy Policy.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setLoading(false);
      Alert.alert('Sign up failed', error.message);
      return;
    }
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id });
    }
    setLoading(false);
    // AuthContext picks up the new session → AppNavigator switches to Main automatically
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top + 16 }]}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={[styles.appIcon, { backgroundColor: T.accent }]}>
            <IconDroplet size={28} color="#fff" filled />
          </View>

          <Text style={[styles.title, { color: T.fg }]}>Create account</Text>
          <Text style={[styles.subtitle, { color: T.fgSoft }]}>Start hydrating smarter in two taps.</Text>

          <View style={styles.form}>
            <TextField
              T={T} label="Name" value={name} onChange={setName}
              placeholder="Alex Rivera"
              icon={<IconUser size={18} color={T.fgSoft} />}
            />
            <TextField
              T={T} label="Email" value={email} onChange={setEmail}
              placeholder="you@example.com" keyboardType="email-address"
              icon={<IconMail size={18} color={T.fgSoft} />}
            />
            <TextField
              T={T} label="Password" value={password} onChange={setPassword}
              placeholder="At least 6 characters" secureTextEntry={!showPw}
              icon={<IconKeyhole size={18} color={T.fgSoft} />}
              trailing={
                <TouchableOpacity onPress={() => setShowPw(s => !s)}>
                  <Text style={[styles.showHide, { color: T.fgSoft }]}>{showPw ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              }
            />

            {password.length > 0 && (
              <View style={styles.strengthWrapper}>
                <View style={styles.strengthBars}>
                  {[1, 2, 3, 4].map(i => (
                    <View
                      key={i}
                      style={[styles.strengthBar, { backgroundColor: i <= strength ? STRENGTH_COLORS[strength] : T.line2 }]}
                    />
                  ))}
                </View>
                {strength > 0 && (
                  <Text style={[styles.strengthLabel, { color: STRENGTH_COLORS[strength] }]}>
                    {STRENGTH_LABELS[strength]}
                  </Text>
                )}
              </View>
            )}

            <TouchableOpacity onPress={() => setAccepted(a => !a)} style={styles.termsRow}>
              <View style={[styles.checkbox, { backgroundColor: accepted ? T.accent : 'transparent', borderColor: accepted ? T.accent : T.line2 }]}>
                {accepted && <IconCheck size={14} color="#fff" />}
              </View>
              <Text style={[styles.termsText, { color: T.fgSoft }]}>
                I agree to the{' '}
                <Text style={{ color: T.accent, fontWeight: '600' }}>Terms</Text>
                {' '}and{' '}
                <Text style={{ color: T.accent, fontWeight: '600' }}>Privacy Policy</Text>.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSignup}
              disabled={loading}
              style={[styles.cta, { backgroundColor: T.accent, opacity: loading ? 0.7 : 1 }]}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.ctaLabel}>Create account</Text>
              }
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={[styles.divider, { backgroundColor: T.line }]} />
              <Text style={[styles.dividerText, { color: T.fgSoft }]}>or sign up with</Text>
              <View style={[styles.divider, { backgroundColor: T.line }]} />
            </View>

            <View style={styles.socialRow}>
              <TouchableOpacity style={[styles.socialBtn, { backgroundColor: T.surface, borderColor: T.line }]}>
                <Svg width="18" height="18" viewBox="0 0 24 24" fill={T.fg}>
                  <Path d="M16.4 13.1c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.6.9-.8 0-1.9-.9-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 2.9 2.4 1.2 0 1.6-.7 3-.7 1.4 0 1.8.7 3 .7 1.2 0 2-1.2 2.8-2.4.9-1.4 1.2-2.7 1.2-2.7-.1 0-2.3-.9-2.3-3.5.1-2.2 1.8-3.2 1.9-3.3-1-1.5-2.7-1.7-3.3-1.7zm-2.5-4.6c.6-.8 1.1-1.9 1-3-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-.9 2.9 1-.1 2-.6 2.6-1.3z" />
                </Svg>
                <Text style={[styles.socialLabel, { color: T.fg }]}>Apple</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.socialBtn, { backgroundColor: T.surface, borderColor: T.line }]}>
                <Svg width="18" height="18" viewBox="0 0 24 24">
                  <Path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.3-1 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4" />
                  <Path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6C4.7 19.7 8.1 22 12 22z" fill="#34A853" />
                  <Path d="M6.4 13.9c-.2-.6-.3-1.3-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z" fill="#FBBC05" />
                  <Path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C16.9 2.9 14.7 2 12 2 8.1 2 4.7 4.3 3.1 7.5l3.3 2.6c.8-2.4 3-4.2 5.6-4.2z" fill="#EA4335" />
                </Svg>
                <Text style={[styles.socialLabel, { color: T.fg }]}>Google</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
          <Text style={[styles.footerText, { color: T.fgSoft }]}>
            Already have an account?{' '}
            <Text onPress={() => navigation.replace('Login')} style={[styles.footerLink, { color: T.accent }]}>
              Log in
            </Text>
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 20 },
  appIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.56, marginBottom: 8, lineHeight: 31 },
  subtitle: { fontSize: 15, lineHeight: 22 },
  form: { marginTop: 28 },
  showHide: { fontSize: 12, fontWeight: '600', paddingHorizontal: 4 },
  strengthWrapper: { marginTop: -6, marginBottom: 14, paddingLeft: 4 },
  strengthBars: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontSize: 11, fontWeight: '600' },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 4, marginBottom: 16 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 },
  termsText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  cta: { height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24 },
  ctaLabel: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: -0.16 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  divider: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: '500' },
  socialRow: { flexDirection: 'row', gap: 10 },
  socialBtn: { flex: 1, height: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1 },
  socialLabel: { fontSize: 14, fontWeight: '600' },
  footer: { paddingHorizontal: 24, alignItems: 'center' },
  footerText: { fontSize: 14 },
  footerLink: { fontWeight: '600' },
});
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/auth/SignupScreen.tsx
git commit -m "feat: wire SignupScreen to supabase.auth.signUp and create default profile row"
```

---

### Task 10: Wire WeightScreen to save weight via AppContext

On "That looks right", call `actions.setWeightKg` and `actions.setGoalMl` before navigating. These actions persist to the `profiles` table automatically.

**Files:**
- Modify: `src/screens/onboarding/WeightScreen.tsx`

- [ ] **Step 1: Update the CTA handler in WeightScreen.tsx**

The only change is in the `onPress` of the "That looks right" TouchableOpacity (line 114). Replace:

```typescript
onPress={() => navigation.navigate('OnbReminders')}
```

with:

```typescript
onPress={() => {
  actions.setWeightKg(weightKg);
  actions.setGoalMl(Math.round(weightKg * 33));
  navigation.navigate('OnbReminders');
}}
```

Also add `actions` to the destructuring at the top of the component (line 25):

```typescript
const { state, actions } = useApp();
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/onboarding/WeightScreen.tsx
git commit -m "feat: save weight and goal to Supabase from WeightScreen"
```

---

### Task 11: Wire RemindersScreen to save settings via AppContext

On "You're all set", call `actions.setReminderInterval`, `actions.setStartHour`, and `actions.setEndHour` before navigating.

**Files:**
- Modify: `src/screens/onboarding/RemindersScreen.tsx`

- [ ] **Step 1: Update the CTA handler in RemindersScreen.tsx**

The `useState` variable is named `interval` but conflicts with the global `setInterval`. Rename the local setter to avoid confusion. The `onPress` of the "You're all set" CTA (line 115) currently reads:

```typescript
onPress={() => navigation.replace('Main')}
```

Replace with:

```typescript
onPress={() => {
  actions.setReminderInterval(interval);
  actions.setStartHour(startHour);
  actions.setEndHour(endHour);
  navigation.replace('Login');
}}
```

Also add `actions` to the destructuring at line 47:

```typescript
const { state, actions } = useApp();
```

Do the same for the Skip button (line 61) — replace `navigation.replace('Main')` with `navigation.replace('Login')`.

- [ ] **Step 2: Commit**

```bash
git add src/screens/onboarding/RemindersScreen.tsx
git commit -m "feat: save reminder settings to Supabase from RemindersScreen"
```

---

### Task 12: Add Sign Out to SettingsScreen

Add a "Sign out" button at the bottom of Settings that calls `useAuth().signOut()`. On sign-out, `AuthContext` clears the session and `AppNavigator` switches back to Login automatically.

**Files:**
- Modify: `src/screens/settings/SettingsScreen.tsx`

- [ ] **Step 1: Import useAuth and add the Sign Out button**

At the top of `SettingsScreen.tsx`, add the import:

```typescript
import { useAuth } from '../../context/AuthContext';
```

Inside the component (after `const settingsNav = useNavigation<SettingsNav>()`), add:

```typescript
const { signOut } = useAuth();
```

After the closing `</Section>` of the "About" section and before the version `<Text>`, add:

```typescript
<View style={styles.signOutPad}>
  <TouchableOpacity
    onPress={signOut}
    style={[styles.signOutBtn, { backgroundColor: T.surface }]}
  >
    <Text style={[styles.signOutLabel, { color: '#E25C5C' }]}>Sign out</Text>
  </TouchableOpacity>
</View>
```

At the bottom of `StyleSheet.create({...})`, add:

```typescript
signOutPad: { paddingHorizontal: 16, marginBottom: 20 },
signOutBtn: {
  height: 52, borderRadius: 14,
  alignItems: 'center', justifyContent: 'center',
},
signOutLabel: { fontSize: 15, fontWeight: '600' },
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/settings/SettingsScreen.tsx
git commit -m "feat: add Sign Out button to SettingsScreen"
```

---

## Self-Review

**Spec coverage:**
- ✅ Install `@supabase/supabase-js` + `@react-native-async-storage/async-storage` — Task 1
- ✅ Create `src/lib/supabase.ts` singleton — Task 3
- ✅ Wire `LoginScreen` to `supabase.auth.signInWithPassword` — Task 8
- ✅ Wire `SignupScreen` to `supabase.auth.signUp` — Task 9
- ✅ Replace mock `entries[]` with real queries on `water_entries` — Task 6
- ✅ Persist profile settings (units, dark mode, goal, etc.) to `profiles` table — Task 6
- ✅ Add auth state listener for session persistence across restarts — Task 4 + 6
- ✅ Create Supabase tables: `profiles` and `water_entries` — Task 2
- ✅ Onboarding weight/reminders → save to profile — Tasks 10, 11
- ✅ Sign out action — Task 12

**Placeholder scan:** No TBD/TODO in code. `YOUR_PROJECT_REF` and `YOUR_ANON_KEY` are intentional configuration placeholders that the user must replace with real values.

**Type consistency:**
- `AppActions.setReminders` in AppContext matches call sites in SettingsScreen (`actions.setReminders(...)`) ✅
- `AppActions` interface adds `setWeightKg`, `setGoalMl`, `setReminderInterval`, `setStartHour`, `setEndHour` — all used in Tasks 10 and 11 ✅
- `AppState.remindersOn` is set via `setRemindersState` internally, exposed as `remindersOn` ✅
- SettingsScreen calls `actions.setReminders(state.remindersOn)` — matches interface ✅
