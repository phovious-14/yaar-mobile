import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import {
    SpaceGrotesk_300Light,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    useFonts,
} from '@expo-google-fonts/space-grotesk';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import Theme from '@/constants/Theme';
import paperTheme from '@/constants/PaperTheme';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: false,
            staleTime: 60_000,
        },
    },
});

SplashScreen.preventAutoHideAsync();

function AppNavigator() {
    usePushNotifications();
    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Theme.colors.background } }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
                <Stack.Screen name="buyer" />
                <Stack.Screen name="supplier" />
                <Stack.Screen name="auth/phone" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="inquiry/[id]" options={{ animation: 'slide_from_right' }} />
            </Stack>
            <StatusBar style="dark" />
        </View>
    );
}

export default function Layout() {
    const [fontsLoaded, fontError] = useFonts({
        SpaceGrotesk_300Light,
        SpaceGrotesk_400Regular,
        SpaceGrotesk_500Medium,
        SpaceGrotesk_600SemiBold,
        SpaceGrotesk_700Bold,
    });

    useEffect(() => {
        if (fontsLoaded || fontError) SplashScreen.hideAsync();
    }, [fontsLoaded, fontError]);

    if (!fontsLoaded && !fontError) return null;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <BottomSheetModalProvider>
                <QueryClientProvider client={queryClient}>
                    <PaperProvider theme={paperTheme}>
                        <AuthProvider>
                            <ToastProvider>
                                <AppNavigator />
                            </ToastProvider>
                        </AuthProvider>
                    </PaperProvider>
                </QueryClientProvider>
            </BottomSheetModalProvider>
        </GestureHandlerRootView>
    );
}
