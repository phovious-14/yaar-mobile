import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import Theme from '@/constants/Theme';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: false,
            staleTime: 60_000,
        },
    },
});

function AppNavigator() {
    usePushNotifications();
    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Theme.colors.background } }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
                <Stack.Screen name="(tabs)" />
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
    return <GestureHandlerRootView style={{ flex: 1 }}><QueryClientProvider client={queryClient}><AuthProvider><ToastProvider><AppNavigator /></ToastProvider></AuthProvider></QueryClientProvider></GestureHandlerRootView>;
}
