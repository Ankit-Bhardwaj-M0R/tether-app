import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/design';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useConnectionStore } from '@/stores/connectionStore';
import { supabase } from '@/lib/supabase';
import { useAuthSession } from '@/hooks/useConnection';

export default function SettingsScreen() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const { connection, dissolveConnection } = useConnectionStore();
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/(auth)/welcome');
  };

  const handleDissolve = () => {
    Alert.alert(
      'Dissolve connection?',
      'This will permanently end your connection. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Dissolve',
          style: 'destructive',
          onPress: async () => {
            await dissolveConnection();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Settings</Text>

        {/* Account info */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Text style={styles.infoLabel}>User ID</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {session?.user?.id ?? '—'}
          </Text>
          <Text style={styles.infoLabel}>Auth type</Text>
          <Text style={styles.infoValue}>
            {session?.user?.is_anonymous ? 'Anonymous' : 'Email'}
          </Text>
          {session?.user?.is_anonymous && (
            <Text style={styles.warning}>
              ⚠ Anonymous accounts are tied to this device. Back up with email to keep your connection if you reinstall.
            </Text>
          )}
        </Card>

        {/* Connection info */}
        {connection && (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Connection</Text>
            <Text style={styles.infoLabel}>Connection ID</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{connection.id}</Text>
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={styles.infoValue}>{connection.status}</Text>
          </Card>
        )}

        {/* Danger zone */}
        <View style={styles.dangerZone}>
          {connection?.status === 'active' && (
            <Button
              label="Dissolve Connection"
              onPress={handleDissolve}
              variant="ghost"
              style={styles.dangerButton}
            />
          )}
          <Button
            label="Sign Out"
            onPress={handleSignOut}
            variant="ghost"
          />
        </View>

        <Text style={styles.version}>Tether v1.0.0</Text>
      </ScrollView>

      <Toast
        message={toastMsg}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.base,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  title: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.heading.sizes.lg,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  card: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.heading.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  infoLabel: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.text.tertiary,
  },
  infoValue: {
    fontFamily: typography.mono.fontFamily,
    fontSize: typography.mono.sizes.sm,
    color: colors.text.primary,
  },
  warning: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.brand.amber,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  dangerZone: {
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.lg,
  },
  dangerButton: {
    // intentionally plain
  },
  version: {
    fontFamily: typography.mono.fontFamily,
    fontSize: typography.mono.sizes.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
