import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing, radius } from '@/constants/design';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'lg' | 'md' | 'sm';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const height = size === 'lg' ? 56 : size === 'md' ? 48 : 40;

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        activeOpacity={0.85}
        style={[styles.touchable, { height, opacity: disabled ? 0.5 : 1 }, style]}
      >
        <LinearGradient
          colors={[colors.brand.amber, colors.brand.amberSoft]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, { height, borderRadius: radius.full }]}
        >
          {loading ? (
            <ActivityIndicator color={colors.text.inverse} />
          ) : (
            <Text style={[styles.label, styles.primaryLabel, { fontSize: typography.heading.sizes[size === 'lg' ? 'md' : 'sm'] }]}>
              {label}
            </Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        activeOpacity={0.7}
        style={[styles.touchable, styles.secondary, { height, opacity: disabled ? 0.5 : 1 }, style]}
      >
        {loading ? (
          <ActivityIndicator color={colors.brand.amber} />
        ) : (
          <Text style={[styles.label, styles.secondaryLabel]}>{label}</Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      activeOpacity={0.6}
      style={[styles.touchable, { height, opacity: disabled ? 0.5 : 1 }, style]}
    >
      <Text style={[styles.label, styles.ghostLabel]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  secondary: {
    borderWidth: 1,
    borderColor: colors.border.brand,
    backgroundColor: colors.brand.amberDim,
    paddingHorizontal: spacing.xl,
  },
  label: {
    fontFamily: typography.heading.fontFamily,
  },
  primaryLabel: {
    color: colors.text.inverse,
    fontSize: typography.heading.sizes.sm,
  },
  secondaryLabel: {
    color: colors.brand.amberSoft,
    fontSize: typography.heading.sizes.sm,
  },
  ghostLabel: {
    color: colors.text.secondary,
    fontSize: typography.body.sizes.md,
  },
});
