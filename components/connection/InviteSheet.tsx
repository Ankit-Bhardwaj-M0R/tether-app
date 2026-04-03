import React, { useRef, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { colors, typography, spacing, radius } from '@/constants/design';
import { Button } from '@/components/ui/Button';
import { truncateToken } from '@/lib/utils';

interface InviteSheetProps {
  inviteLink: string;
  onCopied: () => void;
  isConnected: boolean;
}

function WaitingDot({ delay }: { delay: number }) {
  const y = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(withTiming(-6, { duration: 400 }), withTiming(0, { duration: 400 })),
        -1,
        false
      )
    );
  }, [delay, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  return <Animated.View style={[styles.dot, style]} />;
}

export function InviteSheet({ inviteLink, onCopied, isConnected }: InviteSheetProps) {
  const snapPoints = ['45%'];

  const handleShare = useCallback(async () => {
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(inviteLink, {
        dialogTitle: 'Invite to Tether',
        mimeType: 'text/plain',
        UTI: 'public.plain-text',
      });
    }
  }, [inviteLink]);

  const handleCopy = useCallback(async () => {
    await Clipboard.setStringAsync(inviteLink);
    onCopied();
  }, [inviteLink, onCopied]);

  const displayLink = inviteLink.replace('https://', '');

  return (
    <View style={styles.content}>
      {/* Waiting animation */}
      {!isConnected && (
        <View style={styles.waitingRow}>
          <Text style={styles.waitingText}>Waiting for them…</Text>
          <View style={styles.dots}>
            <WaitingDot delay={0} />
            <WaitingDot delay={150} />
            <WaitingDot delay={300} />
          </View>
        </View>
      )}

      {/* Link card */}
      <Pressable
        onPress={handleCopy}
        style={({ pressed }) => [styles.linkCard, pressed && { opacity: 0.7 }]}
        accessibilityLabel="Copy invite link"
        accessibilityRole="button"
      >
        <Text style={styles.linkText} numberOfLines={1}>
          {displayLink}
        </Text>
        <Text style={styles.tapToCopy}>tap to copy</Text>
      </Pressable>

      {/* Actions */}
      <Button
        label="Share via WhatsApp / SMS"
        onPress={handleShare}
        variant="primary"
        size="lg"
        style={styles.shareButton}
      />
      <Button
        label="Copy Link"
        onPress={handleCopy}
        variant="secondary"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    flex: 1,
  },
  waitingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  waitingText: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.heading.sizes.md,
    color: colors.text.primary,
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brand.amber,
  },
  linkCard: {
    backgroundColor: colors.bg.elevated,
    borderWidth: 1,
    borderColor: colors.border.brand,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  linkText: {
    fontFamily: typography.mono.fontFamily,
    fontSize: typography.mono.sizes.md,
    color: colors.brand.amberSoft,
  },
  tapToCopy: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.text.tertiary,
  },
  shareButton: {
    width: '100%',
  },
});
