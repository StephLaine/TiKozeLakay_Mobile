import * as Google from 'expo-auth-session/providers/google';
import { Image } from 'expo-image';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

WebBrowser.maybeCompleteAuthSession();
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MobileAuthField } from '@/components/auth/mobile-auth-field';
import { MobileScreenBackground } from '@/components/ui/mobile-screen-background';
import { Pressable3D } from '@/components/ui/pressable-3d';
import { DEMO_BACKEND_CREDENTIALS } from '@/constants/auth';
import { SpruhaColors } from '@/constants/spruha-theme';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';

export default function LoginScreen() {
  const router = useRouter();
  const { login, loginWithGoogle, error, clearError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [, googleResponse, googlePrompt] = Google.useIdTokenAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '',
  });

  useEffect(() => {
    if (googleResponse?.type === 'success') {
      const idToken = googleResponse.params.id_token;
      if (idToken) {
        setIsGoogleLoading(true);
        loginWithGoogle(idToken).then((success) => {
          setIsGoogleLoading(false);
          if (success) {
            router.replace('/record' as Href);
          }
        });
      }
    } else if (googleResponse?.type === 'error') {
      clearError();
    }
  }, [googleResponse]);

  const heroY = useSharedValue(28);
  const heroOpacity = useSharedValue(0);
  const sheetY = useSharedValue(120);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    heroOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    heroY.value = withSpring(0, { damping: 16, stiffness: 120 });
    sheetOpacity.value = withDelay(180, withTiming(1, { duration: 500 }));
    sheetY.value = withDelay(180, withSpring(0, { damping: 18, stiffness: 140 }));
  }, [heroOpacity, heroY, sheetOpacity, sheetY]);

  const heroStyle = useAnimatedStyle(() => ({
    opacity: heroOpacity.value,
    transform: [{ translateY: heroY.value }, { perspective: 800 }, { rotateX: '-4deg' }],
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  const handleLogin = async () => {
    clearError();
    setIsSubmitting(true);
    const success = await login(username.trim(), password);
    setIsSubmitting(false);
    if (success) {
      router.replace('/record' as Href);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <MobileScreenBackground />

      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}>
          <View style={styles.flex}>
            <Animated.View style={[styles.hero, heroStyle]}>
              <View style={styles.logoOrb}>
                <Image
                  source={require('@/assets/images/auth-user.svg')}
                  style={styles.logoImage}
                  contentFit="contain"
                />
              </View>
              <Text style={styles.appName}>TiKozeLakay</Text>
              <Text style={styles.tagline}>Your voice, your home</Text>
            </Animated.View>

            <Animated.View style={[styles.sheet, sheetStyle]}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>Welcome back</Text>
              <Text style={styles.sheetSubtitle}>Sign in to continue</Text>

              {error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <MobileAuthField
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
                label="Username"
                onChangeText={setUsername}
                placeholder="Enter your username"
                value={username}
              />
              <MobileAuthField
                autoCapitalize="none"
                editable={!isSubmitting}
                label="Password"
                onChangeText={setPassword}
                placeholder="Enter your password"
                secureTextEntry
                value={password}
              />

              <Pressable3D
                disabled={!username || !password}
                label="Sign In"
                loading={isSubmitting}
                onPress={handleLogin}
              />

              <Pressable style={styles.forgotLink} onPress={() => router.push('/forgot-password' as Href)}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <Pressable
                disabled={isGoogleLoading || isSubmitting}
                onPress={() => googlePrompt()}
                style={({ pressed }) => [
                  styles.googleButton,
                  pressed && styles.pressed,
                  (isGoogleLoading || isSubmitting) && styles.googleButtonDisabled,
                ]}>
                {isGoogleLoading ? (
                  <ActivityIndicator color={SpruhaColors.primary} size="small" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="google" size={20} color="#DB4437" />
                    <Text style={styles.googleButtonText}>Continue with Google</Text>
                  </>
                )}
              </Pressable>

              <Pressable
                style={styles.createAccountLink}
                onPress={() => router.push('/register' as Href)}>
                <Text style={styles.createAccountText}>
                  No account yet?{' '}
                  <Text style={styles.createAccountTextBold}>Create one</Text>
                </Text>
              </Pressable>

              <Text style={styles.demoText}>
                Backend · {DEMO_BACKEND_CREDENTIALS.username} / {DEMO_BACKEND_CREDENTIALS.password}
              </Text>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#1e1a4a',
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  logoOrb: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.four,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 16,
    transform: [{ perspective: 600 }, { rotateX: '-8deg' }],
  },
  logoImage: {
    width: 64,
    height: 64,
  },
  appName: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  tagline: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 15,
    marginTop: Spacing.two,
    fontWeight: '500',
  },
  sheet: {
    backgroundColor: SpruhaColors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(98, 89, 202, 0.25)',
    alignSelf: 'center',
    marginBottom: Spacing.four,
  },
  sheetTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: SpruhaColors.text,
    marginBottom: 4,
  },
  sheetSubtitle: {
    fontSize: 14,
    color: SpruhaColors.textMuted,
    marginBottom: Spacing.four,
  },
  errorBox: {
    backgroundColor: 'rgba(253, 96, 116, 0.12)',
    borderRadius: 12,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: SpruhaColors.danger,
  },
  errorText: {
    color: SpruhaColors.danger,
    fontSize: 13,
  },
  forgotLink: {
    alignSelf: 'center',
    marginTop: Spacing.four,
    padding: Spacing.two,
  },
  forgotText: {
    color: SpruhaColors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.three,
    gap: Spacing.two,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: SpruhaColors.border,
  },
  dividerText: {
    color: SpruhaColors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1.5,
    borderColor: SpruhaColors.border,
    borderRadius: 14,
    paddingVertical: 14,
    backgroundColor: SpruhaColors.white,
  },
  googleButtonDisabled: {
    opacity: 0.6,
  },
  googleButtonText: {
    color: SpruhaColors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  createAccountLink: {
    alignSelf: 'center',
    padding: Spacing.two,
  },
  createAccountText: {
    color: SpruhaColors.textMuted,
    fontSize: 14,
  },
  createAccountTextBold: {
    color: SpruhaColors.primary,
    fontWeight: '700',
  },
  demoText: {
    textAlign: 'center',
    color: SpruhaColors.textMuted,
    fontSize: 12,
    marginTop: Spacing.two,
  },
});
