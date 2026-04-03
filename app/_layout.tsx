import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useFonts,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  DMSans_400Regular,
  DMSans_600SemiBold,
} from '@expo-google-fonts/dm-sans';
import {
  JetBrainsMono_400Regular,
} from '@expo-google-fonts/jetbrains-mono';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from '@/widgets/widgetTaskHandler';
import { registerBackgroundFetch } from '@/lib/backgroundFetch';
import { supabase } from '@/lib/supabase';
import { useConnectionId } from '@/hooks/useConnection';
import { colors } from '@/constants/design';

SplashScreen.preventAutoHideAsync();

registerWidgetTaskHandler(widgetTaskHandler);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 30 * 1000 },
  },
});

function AuthGuard() {
  const router = useRouter();
  const segments = useSegments();
  const connectionId = useConnectionId();

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const inAuthGroup = segments[0] === '(auth)';
      const inTabsGroup = segments[0] === '(tabs)';

      if (!session && !inAuthGroup) {
        router.replace('/(auth)/welcome');
      } else if (session && connectionId && inAuthGroup) {
        router.replace('/(tabs)/connection');
      }
    });

    return () => listener.subscription.unsubscribe();
  }, [segments, connectionId, router]);

  return null;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Fraunces_700Bold,
    DMSans_400Regular,
    DMSans_600SemiBold,
    JetBrainsMono_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
      registerBackgroundFetch();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg.base }}>
        <AuthGuard />
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.base } }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="invite/[token]" />
        </Stack>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
