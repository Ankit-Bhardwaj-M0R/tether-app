import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Modal,
} from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import { colors, typography, spacing } from '@/constants/design';
import { Button } from '@/components/ui/Button';
import { InviteSheet } from '@/components/connection/InviteSheet';
import { Toast } from '@/components/ui/Toast';
import { useConnectionStore } from '@/stores/connectionStore';
import { supabase } from '@/lib/supabase';
import ConfettiCannon from 'react-native-confetti-cannon';

export default function WelcomeScreen() {
  const router = useRouter();
  const { createConnection, inviteLink, connection, isLoading, error } = useConnectionStore();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const sheetRef = useRef<BottomSheet>(null);
  const confettiRef = useRef<ConfettiCannon>(null);

  const handleMakeConnection = async () => {
    // Ensure anonymous auth
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      await supabase.auth.signInAnonymously();
    }
    await createConnection();
    setSheetOpen(true);
    sheetRef.current?.expand();
  };

  // Watch for connection becoming active
  React.useEffect(() => {
    if (connection?.status === 'active') {
      confettiRef.current?.start();
      setTimeout(() => {
        router.replace('/(auth)/onboarding');
      }, 1500);
    }
  }, [connection?.status, router]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Background glow */}
      <View style={styles.glow} />

      {/* Hero text */}
      <View style={styles.hero}>
        <Text style={styles.title}>✦ Tether ✦</Text>
        <Text style={styles.subtitle}>stay tied to the ones{'\n'}that matter most</Text>
      </View>

      {/* CTA */}
      <View style={styles.cta}>
        <Button
          label="Make a Connection"
          onPress={handleMakeConnection}
          variant="primary"
          size="lg"
          loading={isLoading}
          style={styles.ctaButton}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      {/* Invite bottom sheet */}
      {sheetOpen && inviteLink && (
        <BottomSheet
          ref={sheetRef}
          snapPoints={['50%']}
          backgroundStyle={styles.sheet}
          handleIndicatorStyle={styles.handle}
          backdropComponent={(props) => (
            <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
          )}
        >
          <BottomSheetView style={{ flex: 1 }}>
            <InviteSheet
              inviteLink={inviteLink}
              onCopied={() => showToast('Link copied!')}
              isConnected={connection?.status === 'active'}
            />
          </BottomSheetView>
        </BottomSheet>
      )}

      <Toast
        message={toastMsg}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
      />

      <ConfettiCannon
        ref={confettiRef}
        count={80}
        origin={{ x: 200, y: 0 }}
        autoStart={false}
        colors={[colors.brand.amber, colors.brand.amberSoft, colors.brand.blush, '#ffffff']}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.base,
    justifyContent: 'space-between',
    paddingVertical: spacing.xxxl,
  },
  glow: {
    position: 'absolute',
    top: '30%',
    left: '50%',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.brand.amberDim,
    transform: [{ translateX: -150 }, { translateY: -150 }],
  },
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  title: {
    fontFamily: typography.display.fontFamily,
    fontSize: typography.display.sizes.xl,
    color: colors.text.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.lg,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 26,
  },
  cta: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  ctaButton: {
    width: '100%',
  },
  error: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.status.error,
    textAlign: 'center',
  },
  sheet: {
    backgroundColor: colors.bg.elevated,
  },
  handle: {
    backgroundColor: colors.border.medium,
  },
});
