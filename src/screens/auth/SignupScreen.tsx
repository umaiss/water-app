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
import { signInWithGoogle } from '../../lib/googleSignin';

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
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    await signInWithGoogle();
    setGoogleLoading(false);
  };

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
    if (!data.session) {
      Alert.alert(
        'Verify your email',
        'A confirmation link has been sent to ' + email + '. Please check your inbox and click the link to activate your account.',
      );
    }
    // If data.session exists: AuthContext picks up the new session → AppNavigator switches to Main automatically
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: T.bg, paddingTop: insets.top + 16 }]}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* App icon */}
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

            {/* Password strength meter */}
            {password.length > 0 && (
              <View style={styles.strengthWrapper}>
                <View style={styles.strengthBars}>
                  {[1, 2, 3, 4].map(i => (
                    <View
                      key={i}
                      style={[
                        styles.strengthBar,
                        { backgroundColor: i <= strength ? STRENGTH_COLORS[strength] : T.line2 },
                      ]}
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

            {/* Terms checkbox */}
            <TouchableOpacity
              onPress={() => setAccepted(a => !a)}
              style={styles.termsRow}
            >
              <View style={[
                styles.checkbox,
                {
                  backgroundColor: accepted ? T.accent : 'transparent',
                  borderColor: accepted ? T.accent : T.line2,
                },
              ]}>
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
              <TouchableOpacity
                onPress={handleGoogleSignIn}
                disabled={googleLoading}
                style={[styles.socialBtn, { backgroundColor: T.surface, borderColor: T.line, opacity: googleLoading ? 0.7 : 1 }]}
              >
                {googleLoading
                  ? <ActivityIndicator size="small" color={T.fgSoft} />
                  : <Svg width="18" height="18" viewBox="0 0 24 24">
                      <Path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.3-1 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4" />
                      <Path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6C4.7 19.7 8.1 22 12 22z" fill="#34A853" />
                      <Path d="M6.4 13.9c-.2-.6-.3-1.3-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z" fill="#FBBC05" />
                      <Path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C16.9 2.9 14.7 2 12 2 8.1 2 4.7 4.3 3.1 7.5l3.3 2.6c.8-2.4 3-4.2 5.6-4.2z" fill="#EA4335" />
                    </Svg>
                }
                <Text style={[styles.socialLabel, { color: T.fg }]}>Google</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
          <Text style={[styles.footerText, { color: T.fgSoft }]}>
            Already have an account?{' '}
            <Text
              onPress={() => navigation.replace('Login')}
              style={[styles.footerLink, { color: T.accent }]}
            >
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
  appIcon: {
    width: 52, height: 52, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.56, marginBottom: 8, lineHeight: 31 },
  subtitle: { fontSize: 15, lineHeight: 22 },
  form: { marginTop: 28 },
  showHide: { fontSize: 12, fontWeight: '600', paddingHorizontal: 4 },
  strengthWrapper: { marginTop: -6, marginBottom: 14, paddingLeft: 4 },
  strengthBars: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontSize: 11, fontWeight: '600' },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 4, marginBottom: 16 },
  checkbox: {
    width: 20, height: 20, borderRadius: 6, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1,
  },
  termsText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  cta: {
    height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24,
  },
  ctaLabel: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: -0.16 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  divider: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: '500' },
  socialRow: { flexDirection: 'row', gap: 10 },
  socialBtn: {
    flex: 1, height: 48, borderRadius: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1,
  },
  socialLabel: { fontSize: 14, fontWeight: '600' },
  footer: { paddingHorizontal: 24, alignItems: 'center' },
  footerText: { fontSize: 14 },
  footerLink: { fontWeight: '600' },
});
