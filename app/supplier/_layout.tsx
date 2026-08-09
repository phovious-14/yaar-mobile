import { Redirect, Stack } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '../../components/providers/AuthProvider';
import Theme from '../../constants/Theme';

export default function SupplierLayout() {
    const { user, isLoading } = useAuth();
    if (isLoading) return <View style={{ flex: 1, backgroundColor: Theme.colors.background }} />;
    if (!user) return <Redirect href="/auth/phone" />;
    if (user.role !== 'supplier') return <Redirect href="/buyer" />;
    return <Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(tabs)" /><Stack.Screen name="lead/[routeId]" options={{ animation: 'slide_from_right' }} /></Stack>;
}
