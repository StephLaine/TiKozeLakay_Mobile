import { SymbolView } from 'expo-symbols';

import { symbolName } from '@/utils/symbol-name';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const SIZE = 96;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function RecordingPulseRing() {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1.2, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
      false,
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 0.35,
  }));

  return <Animated.View style={[styles.pulseRing, pulseStyle]} />;
}

type RecordButton3DProps = {
  isRecording: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function RecordButton3D({ isRecording, disabled, onPress }: RecordButton3DProps) {
  const pressed = useSharedValue(0);

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${pressed.value * 6}deg` },
      { scale: (isRecording ? 1.06 : 1) - pressed.value * 0.05 },
      { translateY: pressed.value * 4 },
    ],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pressed.value * 0.02 }],
  }));

  return (
    <View style={styles.container}>
      {isRecording ? <RecordingPulseRing /> : null}
      <Animated.View style={[styles.outerRing, ringStyle]} />
      <View style={styles.shadowPlate} />
      <AnimatedPressable
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => {
          pressed.value = withSpring(1, { damping: 16, stiffness: 300 });
        }}
        onPressOut={() => {
          pressed.value = withSpring(0, { damping: 14, stiffness: 260 });
        }}
        style={[styles.button, buttonStyle, isRecording && styles.buttonRecording]}>
        {isRecording ? (
          <View style={styles.stopIcon} />
        ) : (
          <SymbolView name={symbolName('mic.fill', 'mic', 'mic')} size={40} tintColor="#fff" />
        )}
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SIZE + 48,
    height: SIZE + 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: SIZE + 48,
    height: SIZE + 48,
    borderRadius: (SIZE + 48) / 2,
    borderWidth: 3,
    borderColor: 'rgba(229, 72, 77, 0.6)',
  },
  outerRing: {
    position: 'absolute',
    width: SIZE + 20,
    height: SIZE + 20,
    borderRadius: (SIZE + 20) / 2,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  shadowPlate: {
    position: 'absolute',
    width: SIZE,
    height: 16,
    borderRadius: 8,
    bottom: 8,
    backgroundColor: 'rgba(0,0,0,0.35)',
    transform: [{ scaleX: 1.1 }],
  },
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: '#6259CA',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 2,
    borderTopColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#1e1a4a',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 18,
  },
  buttonRecording: {
    backgroundColor: '#e5484d',
  },
  stopIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
});
