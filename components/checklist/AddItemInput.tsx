import React, { useState, useRef } from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { Plus } from 'lucide-react-native';
import { colors, spacing, radius, typography } from '@/constants/design';

interface AddItemInputProps {
  onAdd: (text: string) => void;
  placeholder?: string;
}

export function AddItemInput({ onAdd, placeholder = 'Add something…' }: AddItemInputProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAdd(text.trim());
    setText('');
  };

  return (
    <View style={styles.container}>
      <TextInput
        ref={inputRef}
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        placeholderTextColor={colors.text.tertiary}
        style={styles.input}
        onSubmitEditing={handleSubmit}
        returnKeyType="done"
        selectionColor={colors.brand.amber}
        accessibilityLabel="New checklist item"
      />
      <Pressable
        onPress={handleSubmit}
        style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.7 }]}
        accessibilityLabel="Add item"
        accessibilityRole="button"
        disabled={!text.trim()}
      >
        <Plus size={20} color={text.trim() ? colors.brand.amber : colors.text.tertiary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg.elevated,
    borderWidth: 1,
    borderColor: colors.border.medium,
    borderRadius: radius.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    gap: spacing.xs,
  },
  input: {
    flex: 1,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.md,
    color: colors.text.primary,
    paddingVertical: spacing.sm,
    minHeight: 48,
  },
  addButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
