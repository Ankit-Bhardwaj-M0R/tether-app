import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/constants/design';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'surface' | 'elevated';
  glow?: boolean;
}

export function Card({ children, style, variant = 'surface', glow = false }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        variant === 'elevated' ? styles.elevated : styles.surface,
        glow && styles.glow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    borderColor: colors.border.brand,
  },
  surface: {
    backgroundColor: colors.bg.surface,
  },
  elevated: {
    backgroundColor: colors.bg.elevated,
  },
  glow: {
    shadowColor: colors.brand.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 30,
    elevation: 8,
  },
});
