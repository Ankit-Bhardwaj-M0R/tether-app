import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, radius } from '@/constants/design';

interface StreakBadgeProps {
  count: number;
}

export function StreakBadge({ count }: StreakBadgeProps) {
  if (count < 2) return null;

  return (
    <View style={styles.badge}>
      <Text style={styles.emoji}>🔥</Text>
      <Text style={styles.text}>{count}-day streak</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brand.amberDim,
    borderWidth: 1,
    borderColor: colors.border.brand,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  emoji: {
    fontSize: 14,
  },
  text: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.brand.amberSoft,
  },
});
