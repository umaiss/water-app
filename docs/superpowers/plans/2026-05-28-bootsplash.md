# Splash Screen (react-native-bootsplash) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the existing `ActivityIndicator` loading screen with a native splash screen that stays visible until Supabase auth resolves, then fades directly into the correct first screen.

**Architecture:** react-native-bootsplash v6 CLI generates all native assets from `src/assets/logo.png`. iOS wires via `customize(_:)` override in `ReactNativeDelegate` (Swift). Android wires via `onCreate` override in `MainActivity` (Kotlin, react-native-screens ≥ 4.16.0 pattern). JS hides the splash in a `useEffect` inside `AppNavigator` after `loading` and `profileLoaded` both resolve — the `ActivityIndicator` fallback is removed entirely.

**Tech Stack:** react-native-bootsplash v6, React Native 0.85.3 (new arch), Swift AppDelegate, Kotlin MainActivity, react-native-screens 4.25.2

---

### Task 1: Install react-native-bootsplash

**Files:**
- Modify: `package.json` (via yarn add)
- Modify: `yarn.lock`

- [ ] **Step 1: Install the package**

```bash
yarn add react-native-bootsplash
```

Expected: package installs cleanly, no peer dependency errors.

- [ ] **Step 2: Verify it's in package.json**

```bash
grep "react-native-bootsplash" package.json
```

Expected: `"react-native-bootsplash": "^6.x.x"` (or current latest).

- [ ] **Step 3: Commit**

```bash
git add package.json yarn.lock
git commit -m "feat: install react-native-bootsplash"
```

---

### Task 2: Generate native splash screen assets

**Files:**
- Create: `ios/BootSplash.storyboard`
- Create: `ios/water_app/Images.xcassets/BootSplashLogo.imageset/` (image assets at multiple densities)
- Create: `android/app/src/main/res/drawable*/` (bootsplash logo drawables)
- Create: `android/app/src/main/res/values/bootsplash_colors.xml` (background color + BootTheme)
- Modify: `ios/water_app/Info.plist` (CLI sets `UILaunchStoryboardName` → `BootSplash`)

- [ ] **Step 1: Run the CLI asset generator**

```bash
yarn react-native-bootsplash generate src/assets/logo.png \
  --platforms=android,ios \
  --background="#2E86FF" \
  --logo-width=100
```

Expected: A list of generated/updated files printed to console, ending with a success message.

- [ ] **Step 2: Verify iOS storyboard was created**

```bash
ls ios/BootSplash.storyboard
```

Expected: file exists.

- [ ] **Step 3: Verify Android resources were created**

```bash
ls android/app/src/main/res/ | grep -i boot
```

Expected: directories/files prefixed with `bootsplash` or a `BootTheme` style in values.

- [ ] **Step 4: Verify Info.plist LaunchScreen was updated**

```bash
grep -A1 "UILaunchStoryboardName" ios/water_app/Info.plist
```

Expected:
```xml
<key>UILaunchStoryboardName</key>
<string>BootSplash</string>
```

If the CLI did NOT update it (it should, but verify), edit `ios/water_app/Info.plist` manually and replace the existing `UILaunchStoryboardName` value:
```xml
<key>UILaunchStoryboardName</key>
<string>BootSplash</string>
```

- [ ] **Step 5: Commit generated assets**

```bash
git add ios/ android/app/src/main/res/
git commit -m "feat: generate bootsplash native assets (blue #2E86FF, 100dp logo)"
```

---

### Task 3: iOS native wiring

**Files:**
- Modify: `ios/water_app/AppDelegate.swift`
- Modify: `ios/Podfile.lock` (after pod install)

- [ ] **Step 1: Edit AppDelegate.swift**

Replace the entire file contents with:

```swift
import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import RNBootSplash

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    window = UIWindow(frame: UIScreen.main.bounds)

    factory.startReactNative(
      withModuleName: "water_app",
      in: window,
      launchOptions: launchOptions
    )

    return true
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }

  override func customize(_ rootView: RCTRootView) {
    super.customize(rootView)
    RNBootSplash.initWithStoryboard("BootSplash", rootView: rootView)
  }
}
```

- [ ] **Step 2: Run pod install**

```bash
cd ios && pod install && cd ..
```

Expected: `Pod installation complete! There are X dependencies from the Podfile and X total pods installed.`

- [ ] **Step 3: Commit**

```bash
git add ios/water_app/AppDelegate.swift ios/Podfile.lock
git commit -m "feat: wire bootsplash to iOS AppDelegate (customize override)"
```

---

### Task 4: Android native wiring

**Files:**
- Modify: `android/app/src/main/java/com/water_app/MainActivity.kt`

- [ ] **Step 1: Replace the entire contents of MainActivity.kt**

```kotlin
package com.water_app

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory
import com.zoontek.rnbootsplash.RNBootSplash

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "water_app"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
    RNBootSplash.init(this, R.style.BootTheme)
    super.onCreate(savedInstanceState)
  }
}
```

Note: `RNScreensFragmentFactory` is required because react-native-screens is ≥ 4.16.0 (currently 4.25.2). Omitting it would cause crashes on Android with react-navigation.

- [ ] **Step 2: Commit**

```bash
git add android/app/src/main/java/com/water_app/MainActivity.kt
git commit -m "feat: wire bootsplash to Android MainActivity"
```

---

### Task 5: JS integration — replace ActivityIndicator with BootSplash.hide

**Files:**
- Modify: `src/navigation/AppNavigator.tsx`

- [ ] **Step 1: Add BootSplash import**

At the top of `src/navigation/AppNavigator.tsx`, add after the existing RN imports:

```tsx
import BootSplash from 'react-native-bootsplash';
```

- [ ] **Step 2: Add useRef to the React import**

The current React import is:
```tsx
import React from 'react';
```

Change it to:
```tsx
import React, { useRef, useEffect } from 'react';
```

- [ ] **Step 3: Replace the AppNavigator function**

Find and replace the entire `export default function AppNavigator()` block with:

```tsx
export default function AppNavigator() {
  const { session, loading } = useAuth();
  const { state } = useApp();
  const splashHidden = useRef(false);

  useEffect(() => {
    const ready = !loading && (session == null || state.profileLoaded);
    if (ready && !splashHidden.current) {
      splashHidden.current = true;
      BootSplash.hide({ fade: true });
    }
  }, [loading, session, state.profileLoaded]);

  if (loading || (session != null && !state.profileLoaded)) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }}>
        {session == null ? (
          <>
            <Stack.Screen name="OnbWelcome" component={WelcomeScreen} options={{ animation: 'none' }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="Signup" component={SignupScreen} options={{ animation: 'slide_from_right' }} />
          </>
        ) : !state.onboarded ? (
          <>
            <Stack.Screen name="OnbWeight" component={WeightScreen} options={{ animation: 'none' }} />
            <Stack.Screen name="OnbReminders" component={RemindersScreen} options={{ animation: 'slide_from_right' }} />
          </>
        ) : (
          <Stack.Screen name="Main" component={MainTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

Note: Do NOT remove the `View` import from React Native — it is still used by `MainTabNavigator`'s custom `tabBar` renderer further up in the same file.

- [ ] **Step 4: Commit**

```bash
git add src/navigation/AppNavigator.tsx
git commit -m "feat: hide bootsplash after auth resolves, remove ActivityIndicator"
```

---

### Task 6: Test on iOS

- [ ] **Step 1: Build and run**

```bash
yarn ios
```

- [ ] **Step 2: Verify cold launch behavior**

On simulator cold launch (Simulator → Device → Erase All Content and Settings, then re-run):
- Blue screen with white water drop appears immediately before JS loads ✓
- No ActivityIndicator spinner visible at any point ✓
- Splash fades out smoothly once auth resolves ✓
- If no session: splash fades into WelcomeScreen ✓
- If signed in: splash fades into HomeScreen ✓

---

### Task 7: Test on Android

- [ ] **Step 1: Clean build to pick up new drawable resources**

```bash
cd android && ./gradlew clean && cd ..
```

- [ ] **Step 2: Build and run**

```bash
yarn android
```

- [ ] **Step 3: Verify same behavior as iOS**

- Blue splash with white water drop on cold launch ✓
- Smooth fade into correct first screen ✓
- No spinner visible ✓
