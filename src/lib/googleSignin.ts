import { GoogleSignin, isSuccessResponse, statusCodes } from '@react-native-google-signin/google-signin';
import { Alert } from 'react-native';
import { supabase } from './supabase';

// ─── Replace these two values after setting up Google Cloud + Supabase ────────
// 1. Google Cloud Console → APIs & Services → Credentials
//    • Create an OAuth 2.0 "Web application" client  → paste its Client ID below as WEB_CLIENT_ID
//    • Create an OAuth 2.0 "iOS" client (bundle ID must match your app) → paste as IOS_CLIENT_ID
// 2. Supabase dashboard → Authentication → Providers → Google
//    • Enable Google, paste the Web Client ID + Web Client Secret
const WEB_CLIENT_ID = '78837134165-lo2vmronin6ma9h4crkoqoek0va5gr96.apps.googleusercontent.com';
const IOS_CLIENT_ID = 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com';

export function configureGoogleSignIn() {
  GoogleSignin.configure({
    webClientId: WEB_CLIENT_ID,
    iosClientId: IOS_CLIENT_ID,
    scopes: ['email', 'profile'],
  });
}

export async function signInWithGoogle(): Promise<boolean> {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    const response = await GoogleSignin.signIn();

    if (!isSuccessResponse(response)) {
      return false; // user cancelled
    }

    const idToken = response.data.idToken;
    if (!idToken) {
      Alert.alert('Sign in failed', 'No ID token returned — make sure webClientId is set correctly.');
      return false;
    }

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
    });

    if (error) {
      Alert.alert('Sign in failed', error.message);
      return false;
    }

    // Create profile row for first-time Google users; ignore if it already exists
    if (data.user) {
      await supabase
        .from('profiles')
        .upsert({ id: data.user.id }, { ignoreDuplicates: true });
    }

    return true;
  } catch (e: any) {
    if (e.code === statusCodes.SIGN_IN_CANCELLED) return false;
    if (e.code === statusCodes.IN_PROGRESS) return false;
    Alert.alert('Sign in failed', e.message ?? 'Please try again.');
    return false;
  }
}
