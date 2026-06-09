import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { SpruhaColors } from '@/constants/spruha-theme';

function FloatingOrb({
  size,
  top,
  left,
  right,
  delay,
  color,
}: {
  size: number;
  top: number;
  left?: number;
  right?: number;
  delay: number;
  color: string;
}) {
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2800 + delay, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2800 + delay, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [delay, drift]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: drift.value * 18 - 9 },
      { translateX: (drift.value - 0.5) * 12 },
      { scale: 0.92 + drift.value * 0.16 },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.orb,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          top,
          left,
          right,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

export function MobileScreenBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#1e1a4a', '#3d3494', SpruhaColors.primary, '#8b5cf6']}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.35)']}
        style={styles.vignette}
      />
      <FloatingOrb size={180} top={80} left={-40} delay={0} color="rgba(255,255,255,0.08)" />
      <FloatingOrb size={120} top={200} right={-20} delay={400} color="rgba(241,56,139,0.15)" />
      <FloatingOrb size={90} top={420} left={30} delay={800} color="rgba(255,255,255,0.06)" />
    </View>
  );
}

const styles = StyleSheet.create({
  vignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  orb: {
    position: 'absolute',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
  },
});
