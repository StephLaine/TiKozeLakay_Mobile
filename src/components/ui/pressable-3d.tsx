import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const FACE_HEIGHT = 52;
const DEPTH = 5;

type Pressable3DProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function Pressable3D({ label, onPress, disabled, loading, style }: Pressable3DProps) {
  const pressed = useSharedValue(0);
  const isInactive = disabled || loading;

  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * DEPTH }],
  }));

  return (
    <Animated.View style={[styles.wrapper, style]}>
      <View
        style={[
          styles.base,
          { height: FACE_HEIGHT },
          isInactive && styles.baseInactive,
        ]}
      />
      <AnimatedPressable
        disabled={isInactive}
        onPress={onPress}
        onPressIn={() => {
          if (!isInactive) {
            pressed.value = withSpring(1, { damping: 20, stiffness: 400 });
          }
        }}
        onPressOut={() => {
          pressed.value = withSpring(0, { damping: 18, stiffness: 320 });
        }}
        style={[styles.faceHit, { height: FACE_HEIGHT + DEPTH }, faceStyle]}>
        <LinearGradient
          colors={
            isInactive
              ? ['#9b95d4', '#8a84c4']
              : ['#7b71e8', '#6259CA', '#544bb8']
          }
          end={{ x: 0.5, y: 1 }}
          start={{ x: 0.5, y: 0 }}
          style={[styles.face, isInactive && styles.faceInactive]}>
          <View style={styles.faceHighlight} />
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.label}>{label}</Text>
          )}
        </LinearGradient>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginTop: 12,
    position: 'relative',
  },
  base: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: DEPTH,
    borderRadius: 14,
    backgroundColor: '#3f3880',
  },
  baseInactive: {
    backgroundColor: '#6b6599',
  },
  faceHit: {
    width: '100%',
  },
  face: {
    flex: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#2d2866',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  faceInactive: {
    shadowOpacity: 0.12,
    elevation: 2,
  },
  faceHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
});
