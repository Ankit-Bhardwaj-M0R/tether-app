import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';
import { colors } from '@/constants/design';

interface OnlineDotProps {
  isOnline: boolean;
  size?: number;
}

export function OnlineDot({ isOnline, size = 10 }: OnlineDotProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (isOnline && !reducedMotion) {
      scale.value = withRepeat(
        withSequence(withTiming(2, { duration: 750 }), withTiming(1, { duration: 750 })),
        -1,
        false
      );
      opacity.value = withRepeat(
        withSequence(withTiming(0, { duration: 750 }), withTiming(1, { duration: 750 })),
        -1,
        false
      );
    } else {
      scale.value = 1;
      opacity.value = 1;
    }
  }, [isOnline, reducedMotion, scale, opacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.wrapper}>
      {isOnline && (
        <Animated.View
          style={[
            styles.pulse,
            { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.status.online },
            pulseStyle,
          ]}
        />
      )}
      <View
        style={[
          styles.dot,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: isOnline ? colors.status.online : colors.status.offline,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
  },
  pulse: {
    position: 'absolute',
  },
});
