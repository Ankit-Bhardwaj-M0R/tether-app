import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { colors, typography, spacing, radius } from '@/constants/design';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useConnectionStore } from '@/stores/connectionStore';

const STEPS = 3;

export default function OnboardingScreen() {
  const router = useRouter();
  const { renameConnection } = useConnectionStore();
  const [step, setStep] = useState(0);
  const [connectionName, setConnectionName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = async () => {
    if (step === 0) {
      // Save connection name
      if (connectionName.trim()) {
        await renameConnection(connectionName.trim());
      }
      setStep(1);
    } else if (step === 1) {
      // Request notification permission
      await Notifications.requestPermissionsAsync();
      setStep(2);
    } else {
      // Widget setup — navigate to app
      router.replace('/(tabs)/connection');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress dots */}
      <View style={styles.progress}>
        {Array.from({ length: STEPS }).map((_, i) => (
          <View key={i} style={[styles.progressDot, i === step && styles.progressDotActive]} />
        ))}
      </View>

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {step === 0 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What do you want{'\n'}to call this?</Text>
            <Text style={styles.stepSubtitle}>Give your connection a name. Only you'll see it.</Text>
            <Input
              value={connectionName}
              onChangeText={setConnectionName}
              placeholder="e.g. My GF 💛, Babe, Mom"
              autoFocus
              containerStyle={styles.input}
            />
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>🔔</Text>
            <Text style={styles.stepTitle}>Allow notifications?</Text>
            <Text style={styles.stepSubtitle}>
              We'll let you know when your person checks something off, adds a new item, or is thinking of you.
            </Text>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>📱</Text>
            <Text style={styles.stepTitle}>Add it to your{'\n'}homescreen</Text>
            <Text style={styles.stepSubtitle}>
              {Platform.OS === 'ios'
                ? 'Long press on your homescreen → Edit → + → search "Tether"'
                : 'Long press on your homescreen → Widgets → search "Tether"'}
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>

      <View style={styles.actions}>
        <Button
          label={step < STEPS - 1 ? 'Continue' : 'Go to my connection'}
          onPress={handleNext}
          variant="primary"
          size="lg"
          loading={isLoading}
          style={styles.button}
        />
        {step < STEPS - 1 && (
          <Button
            label="Skip"
            onPress={() => setStep((s) => s + 1)}
            variant="ghost"
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.base,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },
  progress: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.text.tertiary,
  },
  progressDotActive: {
    backgroundColor: colors.brand.amber,
    width: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  stepContent: {
    gap: spacing.md,
  },
  stepEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  stepTitle: {
    fontFamily: typography.display.fontFamily,
    fontSize: typography.display.sizes.md,
    color: colors.text.primary,
    lineHeight: 40,
  },
  stepSubtitle: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.sizes.lg,
    color: colors.text.secondary,
    lineHeight: 26,
  },
  input: {
    marginTop: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  button: {
    width: '100%',
  },
});
