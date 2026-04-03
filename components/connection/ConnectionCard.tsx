import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';
import { colors, typography, spacing, radius } from '@/constants/design';
import { OnlineDot } from './OnlineDot';
import { StreakBadge } from './StreakBadge';
import { formatConnectionDate } from '@/lib/utils';
import type { Connection, ConnectionMember } from '@/stores/connectionStore';

interface ConnectionCardProps {
  connection: Connection;
  myMember: ConnectionMember;
  isPartnerOnline: boolean;
  onRename: () => void;
  onChecklist: () => void;
}

export function ConnectionCard({
  connection,
  myMember,
  isPartnerOnline,
  onRename,
  onChecklist,
}: ConnectionCardProps) {
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (isPartnerOnline && !reducedMotion) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.005, { duration: 1500 }),
          withTiming(1.0, { duration: 1500 })
        ),
        -1,
        false
      );
    } else {
      scale.value = withTiming(1.0, { duration: 300 });
    }
  }, [isPartnerOnline, reducedMotion, scale]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.cardWrapper, cardStyle]}>
      <View style={styles.card}>
        {/* Online indicator */}
        <View style={styles.statusRow}>
          <OnlineDot isOnline={isPartnerOnline} />
          <Text style={styles.statusText}>
            {isPartnerOnline ? 'online now' : 'offline'}
          </Text>
        </View>

        {/* Connection name */}
        <Pressable
          onPress={onRename}
          style={({ pressed }) => [styles.nameWrapper, pressed && { opacity: 0.75 }]}
          accessibilityLabel="Tap to rename this connection"
          accessibilityRole="button"
        >
          <Text style={styles.name} numberOfLines={1}>
            {myMember.display_name}
          </Text>
          <Text style={styles.editHint}>tap to rename</Text>
        </Pressable>

        {/* Since date */}
        <Text style={styles.since}>
          Together since {formatConnectionDate(connection.created_at)}
        </Text>

        {/* Streak */}
        <StreakBadge count={myMember.streak_count} />

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            onPress={onRename}
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel="Rename connection"
          >
            <Text style={styles.actionText}>Rename</Text>
          </Pressable>
          <Pressable
            onPress={onChecklist}
            style={[styles.actionButton, styles.actionButtonPrimary]}
            accessibilityRole="button"
            accessibilityLabel="Open checklist"
          >
            <Text style={[styles.actionText, styles.actionTextPrimary]}>Checklist</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    shadowColor: colors.brand.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
    elevation: 8,
  },
  card: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.brand,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusText: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.text.tertiary,
  },
  nameWrapper: {
    gap: 2,
  },
  name: {
    fontFamily: typography.display.fontFamily,
    fontSize: typography.display.sizes.lg,
    color: colors.text.primary,
  },
  editHint: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.text.tertiary,
  },
  since: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.text.secondary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.medium,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  actionButtonPrimary: {
    borderColor: colors.border.brand,
    backgroundColor: colors.brand.amberDim,
  },
  actionText: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.body.sizes.md,
    color: colors.text.secondary,
  },
  actionTextPrimary: {
    color: colors.brand.amberSoft,
  },
});
