import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, typography, spacing } from '@/constants/design';
import { ChecklistItem } from '@/components/checklist/ChecklistItem';
import { AddItemInput } from '@/components/checklist/AddItemInput';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Toast } from '@/components/ui/Toast';
import { useChecklistStore } from '@/stores/checklistStore';
import { useConnectionId, useAuthSession } from '@/hooks/useConnection';
import { useConnectionStore } from '@/stores/connectionStore';
import { CheckSquare } from 'lucide-react-native';
import { useChecklist } from '@/hooks/useChecklist';
import type { ChecklistItem as ChecklistItemType } from '@/lib/firebase';

export default function ChecklistScreen() {
  const { data: session } = useAuthSession();
  const connectionId = useConnectionId();
  const { myMember, partnerMember } = useConnectionStore();
  const { items, isLoading, error, addItem, toggleItem, deleteItem } = useChecklist(connectionId);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const userId = session?.user?.id ?? '';

  const handleAdd = async (text: string) => {
    if (!connectionId || !userId) return;
    await addItem(connectionId, text, userId);
  };

  const handleToggle = async (itemId: string, checked: boolean) => {
    if (!connectionId || !userId) return;
    await toggleItem(connectionId, itemId, checked, userId);
    if (checked) {
      setToastMsg('Checked off ✓');
      setToastVisible(true);
    }
  };

  const handleDelete = async (itemId: string) => {
    if (!connectionId) return;
    await deleteItem(connectionId, itemId);
  };

  if (isLoading) return <LoadingState />;

  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Shared List</Text>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        {items.length === 0 ? (
          <EmptyState
            title="Your list is empty"
            subtitle="Add something for your connection to see. They can check it off when done."
            icon={<CheckSquare size={40} color={colors.text.tertiary} />}
          />
        ) : (
          <FlatList
            data={[...unchecked, ...checked]}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ChecklistItem
                item={item}
                myName={myMember?.display_name ?? 'Me'}
                partnerName={partnerMember?.display_name ?? 'Them'}
                myUserId={userId}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}

        <View style={styles.inputRow}>
          <AddItemInput onAdd={handleAdd} />
        </View>

        <Toast
          message={toastMsg}
          visible={toastVisible}
          onHide={() => setToastVisible(false)}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.base,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  title: {
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.heading.sizes.lg,
    color: colors.text.primary,
  },
  errorText: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.sm,
    color: colors.status.error,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border.subtle,
  },
  inputRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
  },
});
