import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  runOnJS,
  useReducedMotion,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors, typography, spacing, radius } from '@/constants/design';
import { Avatar } from '@/components/ui/Avatar';
import type { ChecklistItem as ChecklistItemType } from '@/lib/firebase';

interface ChecklistItemProps {
  item: ChecklistItemType;
  myName: string;
  partnerName: string;
  myUserId: string;
  onToggle: (itemId: string, checked: boolean) => void;
  onDelete: (itemId: string) => void;
}

export function ChecklistItem({
  item,
  myName,
  partnerName,
  myUserId,
  onToggle,
  onDelete,
}: ChecklistItemProps) {
  const checkScale = useSharedValue(1);
  const rowOpacity = useSharedValue(1);
  const rowTranslateY = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  const handlePress = () => {
    const newChecked = !item.checked;
    if (newChecked) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (!reducedMotion) {
        checkScale.value = withSpring(1.3, { stiffness: 180 }, () => {
          checkScale.value = withSpring(1);
        });
        // Fade out after 1.5s
        rowOpacity.value = withDelay(1500, withTiming(0, { duration: 300 }));
        rowTranslateY.value = withDelay(1500, withTiming(-8, { duration: 300 }));
      }
    }
    onToggle(item.id, newChecked);
  };

  const creatorName = item.createdBy === myUserId ? myName : partnerName;

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const rowStyle = useAnimatedStyle(() => ({
    opacity: rowOpacity.value,
    transform: [{ translateY: rowTranslateY.value }],
  }));

  return (
    <Animated.View style={[styles.row, rowStyle]}>
      {/* Checkbox */}
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [styles.checkArea, pressed && { opacity: 0.7 }]}
        accessibilityLabel={item.checked ? 'Uncheck item' : 'Check item'}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
      >
        <Animated.View
          style={[
            styles.checkbox,
            item.checked && styles.checkboxChecked,
            checkStyle,
          ]}
        >
          {item.checked && <Text style={styles.checkmark}>✓</Text>}
        </Animated.View>
      </Pressable>

      {/* Text */}
      <Text
        style={[styles.text, item.checked && styles.textChecked]}
        numberOfLines={2}
      >
        {item.text}
      </Text>

      {/* Creator avatar */}
      <Avatar name={creatorName} size={22} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: 44,
  },
  checkArea: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.border.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.brand.amber,
    borderColor: colors.brand.amber,
  },
  checkmark: {
    color: colors.text.inverse,
    fontSize: 12,
    fontFamily: typography.heading.fontFamily,
  },
  text: {
    flex: 1,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.md,
    color: colors.text.primary,
  },
  textChecked: {
    textDecorationLine: 'line-through',
    color: colors.text.tertiary,
  },
});
