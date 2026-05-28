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
import { signInWithGoogle } from '../../lib/googleSignin';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

function SocialButton({ children, label, T, onPress, loading }: {
  children: React.ReactNode; label: string; T: ReturnType<typeof makeTheme>;
  onPress?: () => void; loading?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      style={[styles.socialBtn, { backgroundColor: T.surface, borderColor: T.line, opacity: loading ? 0.7 : 1 }]}
    >
      {loading ? <ActivityIndicator size="small" color={T.fgSoft} /> : children}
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
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    await signInWithGoogle();
    setGoogleLoading(false);
  };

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
              <SocialButton label="Google" T={T} onPress={handleGoogleSignIn} loading={googleLoading}>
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
