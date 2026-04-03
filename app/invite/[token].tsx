import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, typography, spacing } from '@/constants/design';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { useConnectionStore } from '@/stores/connectionStore';
import { useValidateInviteToken } from '@/hooks/useConnection';
import { supabase } from '@/lib/supabase';

type TokenState = 'loading' | 'valid' | 'already_active' | 'invalid' | 'expired' | 'own_invite';

export default function InviteScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const router = useRouter();
  const { joinConnection, isLoading } = useConnectionStore();
  const { data: connectionData, isLoading: isValidating } = useValidateInviteToken(token ?? null);
  const [tokenState, setTokenState] = useState<TokenState>('loading');
  const [joinError, setJoinError] = useState<string | null>(null);

  useEffect(() => {
    if (isValidating) return;

    if (!connectionData) {
      setTokenState('invalid');
      return;
    }

    if (connectionData.status === 'active') {
      setTokenState('already_active');
      return;
    }

    const expires = new Date(connectionData.token_expires_at);
    if (expires < new Date()) {
      setTokenState('expired');
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.id === connectionData.user_a_id) {
        setTokenState('own_invite');
      } else {
        setTokenState('valid');
      }
    });
  }, [connectionData, isValidating]);

  const handleJoin = async () => {
    if (!token) return;
    const result = await joinConnection(token);
    if (result.success) {
      router.replace('/(auth)/onboarding');
    } else {
      setJoinError(result.error ?? 'Something went wrong');
    }
  };

  if (tokenState === 'loading') return <LoadingState />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {tokenState === 'valid' && (
          <>
            <Text style={styles.emoji}>🫂</Text>
            <Text style={styles.title}>You're invited</Text>
            <Text style={styles.subtitle}>
              Someone wants to create a Tether connection with you. Join to stay in sync on your shared homescreen.
            </Text>
            {joinError && <Text style={styles.error}>{joinError}</Text>}
            <Button
              label="Accept & Connect"
              onPress={handleJoin}
              variant="primary"
              size="lg"
              loading={isLoading}
              style={styles.button}
            />
          </>
        )}

        {tokenState === 'already_active' && (
          <>
            <Text style={styles.emoji}>✅</Text>
            <Text style={styles.title}>Already connected</Text>
            <Text style={styles.subtitle}>This invite link has already been used.</Text>
            <Button label="Go to App" onPress={() => router.replace('/(tabs)/connection')} variant="primary" size="lg" style={styles.button} />
          </>
        )}

        {tokenState === 'expired' && (
          <>
            <Text style={styles.emoji}>⏰</Text>
            <Text style={styles.title}>Link expired</Text>
            <Text style={styles.subtitle}>This invite link expired after 72 hours. Ask them to send a new one.</Text>
          </>
        )}

        {tokenState === 'own_invite' && (
          <>
            <Text style={styles.emoji}>👀</Text>
            <Text style={styles.title}>That's your link</Text>
            <Text style={styles.subtitle}>Share this with someone else — you can't join your own connection.</Text>
            <Button label="Back" onPress={() => router.replace('/(auth)/welcome')} variant="secondary" size="lg" style={styles.button} />
          </>
        )}

        {tokenState === 'invalid' && (
          <>
            <Text style={styles.emoji}>🔗</Text>
            <Text style={styles.title}>Invalid link</Text>
            <Text style={styles.subtitle}>This invite link doesn't exist or has been removed.</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.base,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  emoji: {
    fontSize: 56,
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: typography.display.fontFamily,
    fontSize: typography.display.sizes.md,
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
  error: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.status.error,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    marginTop: spacing.sm,
  },
});
