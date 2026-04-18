import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_700Bold,
  Outfit_900Black
} from '@expo-google-fonts/outfit';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold
} from '@expo-google-fonts/space-grotesk';
import {
  Syne_400Regular,
  Syne_700Bold,
  Syne_800ExtraBold
} from '@expo-google-fonts/syne';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { AuthProvider } from '@/components/providers/AuthProvider';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { PurchasesProvider } from '@/components/providers/PurchasesProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { useLocationTracking } from '@/hooks/use-location-tracking';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '@/lib/tasks/location-task';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export default function Layout() {
  const [fontsLoaded] = useFonts({
    'Outfit-Regular': Outfit_400Regular,
    'Outfit-Medium': Outfit_500Medium,
    'Outfit-Bold': Outfit_700Bold,
    'Outfit-Black': Outfit_900Black,
    'Syne-Regular': Syne_400Regular,
    'Syne-Bold': Syne_700Bold,
    'Syne-ExtraBold': Syne_800ExtraBold,
    'SpaceGrotesk-Regular': SpaceGrotesk_400Regular,
    'SpaceGrotesk-Medium': SpaceGrotesk_500Medium,
    'SpaceGrotesk-Bold': SpaceGrotesk_700Bold,
  });

  // Initialize push notifications
  usePushNotifications();
  // Initialize location tracking
  useLocationTracking();

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: 'black' }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
        <AuthProvider>
          <PurchasesProvider>
            <ToastProvider>
            <View style={{ flex: 1, backgroundColor: 'black' }}>
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'black' } }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="drop/[id]" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="hub/activity" options={{ animation: 'slide_from_right' }} />

                <Stack.Screen name="auth-callback" options={{ presentation: 'modal', headerShown: false }} />
                <Stack.Screen name="auth/callback" options={{ presentation: 'modal', headerShown: false }} />
                <Stack.Screen name="auth/phone" options={{ animation: 'slide_from_right', headerShown: false }} />
              </Stack>
              <StatusBar style="light" />
            </View>
          </ToastProvider>
          </PurchasesProvider>
        </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
