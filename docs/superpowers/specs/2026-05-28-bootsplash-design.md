# Splash Screen — react-native-bootsplash

**Date:** 2026-05-28  
**Approach:** Auth-aware hide (Approach B) — splash stays up until Supabase session resolves, then fades into the correct first screen. No spinner ever visible.

---

## Assets

| Item | Value |
|------|-------|
| Logo file | `src/assets/logo.png` — white water drop, transparent background, 1024×1024 RGBA PNG |
| Background color | `#2E86FF` |
| Logo width | 100dp |

**Requirement:** `assets/logo.png` must be the water drop shape only (white fill, transparent background). The full app icon (blue rounded square) must NOT be used — its rounded corners would render as a box on the blue splash background.

---

## Native Wiring

All native asset generation is handled by the `generate-bootsplash` CLI. No manual native file editing required beyond what the CLI produces.

### iOS
- `AppDelegate.mm`: add `RNBootSplash.initWithStoryboard("BootSplash", rootView: rootView)` call
- `BootSplash.storyboard` created as the new LaunchScreen (replaces default `LaunchScreen.storyboard`)
- `pod install` required after generation

### Android
- `MainActivity.kt`: add `BootSplash.init(this)` call
- Generated resources placed in `res/drawable/`, `res/values/colors.xml`
- Replaces default `launch_background.xml`

---

## JS Integration

**File:** `src/navigation/AppNavigator.tsx`

### What changes
- Remove the `ActivityIndicator` loading fallback entirely
- Add a `useEffect` that watches `loading` (from `AuthContext`) and `state.profileLoaded` (from `AppContext`)
- When both are resolved, call `BootSplash.hide({ fade: true })`
- A `useRef` boolean guard ensures `hide()` is called exactly once

### Logic

```ts
const splashHidden = useRef(false);

useEffect(() => {
  const ready = !loading && (session == null || state.profileLoaded);
  if (ready && !splashHidden.current) {
    splashHidden.current = true;
    BootSplash.hide({ fade: true });
  }
}, [loading, session, state.profileLoaded]);
```

The `NavigationContainer` and all screens render normally underneath — the native splash covers them until `hide()` fires, so there is no flash of unstyled content.

---

## Error / Edge Cases

- If Supabase `getSession()` hangs indefinitely, the splash stays up. This is acceptable — the existing `ActivityIndicator` had the same behavior.
- `BootSplash.hide()` is a no-op if called after the splash is already hidden, so the `useRef` guard is a safety measure, not strictly required.

---

## Steps Summary

1. Logo already saved at `src/assets/logo.png` (1024×1024 RGBA PNG) ✓
2. `yarn add react-native-bootsplash`
3. `yarn react-native generate-bootsplash src/assets/logo.png --background "#2E86FF" --logo-width 100 --platforms ios,android`
4. `cd ios && pod install`
5. Edit `AppDelegate.mm` — add `RNBootSplash.initWithStoryboard` call
6. Edit `MainActivity.kt` — add `BootSplash.init(this)` call
7. Edit `AppNavigator.tsx` — remove `ActivityIndicator`, add `useEffect` hide logic
8. Test: cold launch on iOS simulator + Android emulator
