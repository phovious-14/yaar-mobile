import { Redirect, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { useAuth } from '../../components/providers/AuthProvider';
import { useInquiry } from '../../hooks/use-inquiries';

export default function LegacyInquiryRedirect() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { user } = useAuth();
    const inquiry = useInquiry(user?.role === 'supplier' ? id : undefined);

    if (!id) return <Redirect href={(user?.role === 'supplier' ? '/supplier' : '/buyer') as never} />;
    if (user?.role !== 'supplier') return <Redirect href={`/buyer/request/${id}` as never} />;
    if (inquiry.data?.route_id) return <Redirect href={`/supplier/lead/${inquiry.data.route_id}` as never} />;

    return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#FFFFFF' }}>
            <ActivityIndicator color="#F4511E" />
            <Text style={{ color: '#68717D', fontFamily: 'System', fontSize: 13 }}>
                Opening supplier lead...
            </Text>
        </View>
    );
}
