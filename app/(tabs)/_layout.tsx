import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '../../components/providers/AuthProvider';
import Theme from '../../constants/Theme';

export default function LegacyTabsRedirect() {
    const { user, isLoading } = useAuth();
    if (isLoading) return <View style={{ flex: 1, backgroundColor: Theme.colors.background }} />;
    return <Redirect href={(user?.role === 'supplier' ? '/supplier' : '/buyer') as any} />;
}
