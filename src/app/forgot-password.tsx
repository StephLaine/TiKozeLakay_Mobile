import { Image } from 'expo-image';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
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
import { SpruhaColors } from '@/constants/spruha-theme';
import { Spacing } from '@/constants/theme';
import { ApiError } from '@/services/api-client';
import { forgotPassword } from '@/services/auth-api';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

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

  const handleSubmit = async () => {
    setError(null);
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setIsSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof TypeError) {
        setError('Cannot reach the server. Check your connection.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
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

              {success ? (
                <View style={styles.successBox}>
                  <Text style={styles.successTitle}>Check your email</Text>
                  <Text style={styles.successBody}>
                    We sent a reset link to{' '}
                    <Text style={styles.successEmail}>{email}</Text>. Click it
                    to choose a new password. The link expires in 30 minutes.
                  </Text>
                  <Pressable3D
                    label="Back to Sign In"
                    onPress={() => router.replace('/login' as Href)}
                  />
                </View>
              ) : (
                <>
                  <Text style={styles.sheetTitle}>Forgot password?</Text>
                  <Text style={styles.sheetSubtitle}>
                    Enter your email and we'll send you a reset link.
                  </Text>

                  {error ? (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  ) : null}

                  <MobileAuthField
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isSubmitting}
                    keyboardType="email-address"
                    label="Email"
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    value={email}
                  />

                  <Pressable3D
                    disabled={!email.trim()}
                    label="Send Reset Link"
                    loading={isSubmitting}
                    onPress={handleSubmit}
                  />

                  <Pressable
                    style={styles.backLink}
                    onPress={() => router.replace('/login' as Href)}>
                    <Text style={styles.backLinkText}>
                      Back to <Text style={styles.backLinkBold}>Sign In</Text>
                    </Text>
                  </Pressable>
                </>
              )}
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#1e1a4a' },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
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
  logoImage: { width: 64, height: 64 },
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
  errorText: { color: SpruhaColors.danger, fontSize: 13 },
  successBox: { paddingVertical: Spacing.four, gap: Spacing.three },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#16a34a',
    textAlign: 'center',
  },
  successBody: {
    fontSize: 15,
    color: SpruhaColors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  successEmail: { fontWeight: '700', color: SpruhaColors.text },
  backLink: { alignSelf: 'center', marginTop: Spacing.three, padding: Spacing.two },
  backLinkText: { color: SpruhaColors.textMuted, fontSize: 14 },
  backLinkBold: { color: SpruhaColors.primary, fontWeight: '700' },
});
