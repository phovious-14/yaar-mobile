import { Redirect, Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import { Platform, View } from 'react-native';
import { useAuth } from '../../components/providers/AuthProvider';
import Theme from '../../constants/Theme';

export default function BuyerLayout() {
    const { user, isLoading } = useAuth();
    const { preview } = useGlobalSearchParams<{ preview?: string }>();
    const pathname = usePathname();
    const previewPath = pathname === '/buyer/new' || pathname === '/buyer/request/preview' || pathname === '/buyer/request/preview-quotes';
    const designPreview = __DEV__ && Platform.OS === 'web' && (preview === 'chat' || previewPath);
    if (isLoading) return <View style={{ flex: 1, backgroundColor: Theme.colors.background }} />;
    if (!user && !designPreview) return <Redirect href="/auth/phone" />;
    if (designPreview) return <Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(tabs)" /><Stack.Screen name="request/[id]" options={{ animation: 'slide_from_right' }} /></Stack>;
    if (!user) return <Redirect href="/auth/phone" />;
    if (user.role !== 'buyer') return <Redirect href="/supplier" />;
    return <Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(tabs)" /><Stack.Screen name="request/[id]" options={{ animation: 'slide_from_right' }} /></Stack>;
}
