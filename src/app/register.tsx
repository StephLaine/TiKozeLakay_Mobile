import { Image } from 'expo-image';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { registerUser } from '@/services/auth-api';

export default function RegisterScreen() {
  const router = useRouter();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

  const handleRegister = async () => {
    setError(null);

    if (!firstName.trim() || !lastName.trim() || !username.trim() || !email.trim() || !password) {
      setError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await registerUser({ firstName: firstName.trim(), lastName: lastName.trim(), username: username.trim(), email: email.trim(), password });
      setSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400) {
          setError(err.message);
        } else {
          setError(err.message);
        }
      } else if (err instanceof TypeError) {
        setError('Cannot reach the server. Check your connection.');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = !!(firstName && lastName && username && email && password && confirmPassword);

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
                  <Text style={styles.successTitle}>Account created!</Text>
                  <Text style={styles.successBody}>
                    We sent a confirmation link to{' '}
                    <Text style={styles.successEmail}>{email}</Text>. Click it
                    to activate your account before signing in.
                  </Text>
                  <Pressable3D
                    label="Go to Sign In"
                    onPress={() => router.replace('/login' as Href)}
                  />
                </View>
              ) : (
                <>
                  <Text style={styles.sheetTitle}>Create account</Text>
                  <Text style={styles.sheetSubtitle}>Join as a collector</Text>

                  {error ? (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  ) : null}

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.formScroll}>
                    <MobileAuthField
                      autoCapitalize="words"
                      autoCorrect={false}
                      editable={!isSubmitting}
                      label="First name"
                      onChangeText={setFirstName}
                      placeholder="Enter your first name"
                      value={firstName}
                    />
                    <MobileAuthField
                      autoCapitalize="words"
                      autoCorrect={false}
                      editable={!isSubmitting}
                      label="Last name"
                      onChangeText={setLastName}
                      placeholder="Enter your last name"
                      value={lastName}
                    />
                    <MobileAuthField
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isSubmitting}
                      label="Username"
                      onChangeText={setUsername}
                      placeholder="Choose a username"
                      value={username}
                    />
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
                    <MobileAuthField
                      autoCapitalize="none"
                      editable={!isSubmitting}
                      label="Password"
                      onChangeText={setPassword}
                      placeholder="At least 6 characters"
                      secureTextEntry
                      value={password}
                    />
                    <MobileAuthField
                      autoCapitalize="none"
                      editable={!isSubmitting}
                      label="Confirm password"
                      onChangeText={setConfirmPassword}
                      placeholder="Repeat your password"
                      secureTextEntry
                      value={confirmPassword}
                    />

                    <Pressable3D
                      disabled={!canSubmit}
                      label="Create Account"
                      loading={isSubmitting}
                      onPress={handleRegister}
                    />
                  </ScrollView>

                  <Pressable
                    style={styles.signInLink}
                    onPress={() => router.replace('/login' as Href)}>
                    <Text style={styles.signInText}>
                      Already have an account?{' '}
                      <Text style={styles.signInTextBold}>Sign in</Text>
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
    maxHeight: '70%',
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
  formScroll: {
    paddingBottom: Spacing.two,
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
  successBox: {
    paddingVertical: Spacing.four,
    gap: Spacing.three,
  },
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
  successEmail: {
    fontWeight: '700',
    color: SpruhaColors.text,
  },
  signInLink: {
    alignSelf: 'center',
    marginTop: Spacing.three,
    padding: Spacing.two,
  },
  signInText: {
    color: SpruhaColors.textMuted,
    fontSize: 14,
  },
  signInTextBold: {
    color: SpruhaColors.primary,
    fontWeight: '700',
  },
});
