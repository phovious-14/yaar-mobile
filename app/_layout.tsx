import { Outfit_400Regular, Outfit_500Medium, Outfit_700Bold, Outfit_900Black } from '@expo-google-fonts/outfit';
import { SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Syne_400Regular, Syne_700Bold, Syne_800ExtraBold } from '@expo-google-fonts/syne';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import Theme from '@/constants/Theme';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 2, staleTime: 60_000 } } });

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
    if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: Theme.colors.background }} />;
    return <GestureHandlerRootView style={{ flex: 1 }}><QueryClientProvider client={queryClient}><AuthProvider><ToastProvider><AppNavigator /></ToastProvider></AuthProvider></QueryClientProvider></GestureHandlerRootView>;
}
