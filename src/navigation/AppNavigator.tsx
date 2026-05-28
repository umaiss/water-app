import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import BootSplash from 'react-native-bootsplash';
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
  const { state } = useApp();
  const splashHidden = useRef(false);

  useEffect(() => {
    const ready = !loading && (session == null || state.profileLoaded);
    if (ready && !splashHidden.current) {
      splashHidden.current = true;
      BootSplash.hide({ fade: true }).catch(() => {});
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
