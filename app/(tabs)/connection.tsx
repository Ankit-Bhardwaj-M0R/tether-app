import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, spacing } from '@/constants/design';
import { ConnectionCard } from '@/components/connection/ConnectionCard';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { useConnectionStore } from '@/stores/connectionStore';
import { useConnectionId, useAuthSession } from '@/hooks/useConnection';
import { usePresence } from '@/hooks/usePresence';
import { refreshWidgetData } from '@/lib/widgetData';
import { Link2 } from 'lucide-react-native';

export default function ConnectionScreen() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const connectionId = useConnectionId();
  const {
    connection,
    myMember,
    partnerMember,
    isLoading,
    error,
    loadConnection,
    renameConnection,
    updateLastOpened,
  } = useConnectionStore();

  const { isPartnerOnline } = usePresence(
    connectionId,
    session?.user?.id ?? null
  );

  const [renameVisible, setRenameVisible] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    if (connectionId && !connection) {
      loadConnection(connectionId);
    }
  }, [connectionId, connection, loadConnection]);

  useEffect(() => {
    if (connection?.status === 'active') {
      updateLastOpened();
      if (session?.user?.id) {
        refreshWidgetData(connection.id, session.user.id);
      }
    }
  }, [connection?.id, connection?.status, session?.user?.id]);

  const handleRenameOpen = () => {
    setRenameText(myMember?.display_name ?? '');
    setRenameVisible(true);
  };

  const handleRenameSave = async () => {
    if (renameText.trim()) {
      await renameConnection(renameText.trim());
      setRenameVisible(false);
      setToastMsg('Name updated!');
      setToastVisible(true);
    }
  };

  if (isLoading) return <LoadingState />;

  if (!connection || !connectionId) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState
          title="No connection yet"
          subtitle="Tap the button below to create a new connection and share it with someone."
          icon={<Link2 size={40} color={colors.text.tertiary} />}
        />
        <View style={styles.bottomAction}>
          <Button
            label="Make a Connection"
            onPress={() => router.replace('/(auth)/welcome')}
            variant="primary"
            size="lg"
            style={{ width: '100%' }}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (connection.status === 'pending') {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState
          title="Waiting for them…"
          subtitle="Share your invite link. Once they join, you'll both be connected here."
        />
      </SafeAreaView>
    );
  }

  if (!myMember) return <LoadingState />;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>Your Connection</Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <ConnectionCard
          connection={connection}
          myMember={myMember}
          isPartnerOnline={isPartnerOnline}
          onRename={handleRenameOpen}
          onChecklist={() => router.push('/(tabs)/checklist')}
        />
      </ScrollView>

      {/* Rename modal */}
      <Modal visible={renameVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Rename connection</Text>
              <Input
                value={renameText}
                onChangeText={setRenameText}
                placeholder="e.g. My GF 💛"
                autoFocus
              />
              <View style={styles.modalActions}>
                <Button label="Cancel" onPress={() => setRenameVisible(false)} variant="ghost" />
                <Button label="Save" onPress={handleRenameSave} variant="primary" />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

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
  header: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.heading.sizes.lg,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  errorText: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.status.error,
  },
  bottomAction: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.bg.overlay,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    backgroundColor: colors.bg.elevated,
    borderRadius: 20,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalTitle: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.heading.sizes.md,
    color: colors.text.primary,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
