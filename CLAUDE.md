# Drink Water App — Claude Context

## Project Overview
A React Native hydration tracker app (iOS + Android). Phase 1 is fully built as a working UI. The next step is wiring it to **Supabase** as the backend.

## Tech Stack
- **React Native** 0.85.3
- **TypeScript**
- **Package manager:** yarn (always use yarn, not npm)
- **Navigation:** React Navigation v7 (native-stack + bottom-tabs)
- **SVG / animations:** react-native-svg
- **Safe area:** react-native-safe-area-context

## Running the App
```bash
yarn start          # Metro bundler
yarn ios            # Run on iOS simulator
yarn android        # Run on Android emulator
```

After adding any package with native code, run:
```bash
cd ios && pod install   # then yarn ios
```

## Project Structure
```
src/
  theme/index.ts              # makeTheme(accent, dark) → Theme tokens
  utils/formatters.ts         # fmtAmt, goalDisplay, unitLabel, etc.
  context/AppContext.tsx       # Global state (intake, entries, settings)
  navigation/AppNavigator.tsx  # Root Stack + Tab + Settings nested stack
  components/
    Icons.tsx                 # All custom SVG icons
    ProgressRing.tsx          # Animated SVG ring (Animated.Value)
    ProgressBottle.tsx        # Animated SVG bottle with fill
    QuickAddButton.tsx        # +250/500/750/1000ml buttons
    CustomAmountSheet.tsx     # Modal bottom sheet for custom amount
    TextField.tsx             # Styled text input with focus ring
  screens/
    auth/LoginScreen.tsx
    auth/SignupScreen.tsx
    onboarding/WelcomeScreen.tsx
    onboarding/WeightScreen.tsx
    onboarding/RemindersScreen.tsx
    home/HomeScreen.tsx
    history/HistoryScreen.tsx
    settings/SettingsScreen.tsx
    badges/BadgesScreen.tsx
```

## Navigation Structure
```
Root Stack
├── Login
├── Signup
├── OnbWelcome → OnbWeight → OnbReminders
└── Main (Bottom Tabs)
    ├── Home
    ├── History
    └── SettingsStack (nested NativeStack)
        ├── SettingsMain
        └── Badges
```

## Theme System
Every screen calls `makeTheme(state.accent, state.dark)` to get a `Theme` object. Never hardcode colors — always read from the theme:
```ts
const T = makeTheme(state.accent, state.dark);
// T.bg, T.surface, T.fg, T.fgSoft, T.accent, T.accentSoft, T.line, T.line2
```
Default accent: `#2E86FF`. Options: `['#2E86FF', '#0A6BCB', '#0EA5A4', '#5B7CFA']`

## App State (AppContext)
All state lives in `AppContext`. Access via:
```ts
const { state, actions } = useApp();
```
Key state: `intakeMl`, `entries[]`, `goalMl` (2500), `weightKg` (72), `units` (ml/oz), `remindersOn`, `dark`, `accent`, `progressStyle` (ring/bottle), `customSheetOpen`.

Key actions: `addEntry(ml)`, `removeEntry(id)`, `setUnits`, `setDark`, `setAccent`, `openCustomSheet`, `closeCustomSheet`.

## Current State (UI-only, all data is local/mock)
- All data resets on app restart — no persistence yet
- Auth screens exist but just navigate (no real auth)
- Onboarding collects weight/reminders but doesn't save them
- Settings toggles work in-memory only

## Next Step: Supabase Integration

### Decision
Using **Supabase** (not Firebase) because:
- Data is relational — SQL is a natural fit
- Weekly history queries (avg, streak, totals) are clean with Postgres
- Row Level Security handles user data isolation at DB level
- No vendor lock-in

### Planned Database Schema
```sql
-- Handled by Supabase Auth
auth.users

-- User profile & settings
profiles (
  id          uuid references auth.users primary key,
  weight_kg   numeric,
  goal_ml     integer default 2500,
  units       text default 'ml',        -- 'ml' | 'oz'
  reminder_on boolean default true,
  reminder_interval integer default 60,
  start_hour  integer default 8,
  end_hour    integer default 22,
  accent      text default '#2E86FF',
  dark_mode   boolean default false,
  progress_style text default 'ring',   -- 'ring' | 'bottle'
  created_at  timestamptz default now()
)

-- Water intake log
water_entries (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users not null,
  ml          integer not null,
  logged_at   timestamptz default now()
)
```

### Storage Estimate (10,000 users)
- Profiles: ~2 MB (negligible)
- Water entries: ~300–800 MB/year at 30% DAU, 5 logs/day
- Supabase Pro plan ($25/mo) gives 8 GB — sufficient for years
- Mitigation: archive entries older than 90 days, or store daily aggregates

### What Needs to Change for Supabase
1. Install `@supabase/supabase-js` + `@react-native-async-storage/async-storage`
2. Replace `AppContext` local state with Supabase queries
3. Wire `LoginScreen` / `SignupScreen` to `supabase.auth.signInWithPassword` / `signUp`
4. Replace mock `entries[]` with real-time queries on `water_entries`
5. Persist profile settings (units, dark mode, goal, etc.) to `profiles` table
6. Add a Supabase client singleton (`src/lib/supabase.ts`)
7. Add auth state listener to handle session persistence across restarts
