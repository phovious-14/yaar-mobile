import { StatusBar } from 'expo-status-bar';
import { CircleDollarSign, Clock3, Trophy } from 'lucide-react-native';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../components/providers/AuthProvider';
import { AppHeader, EmptyState, ErrorState, MetricTile, Screen, SectionTitle } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useSupplierLeads } from '../../../hooks/use-inquiries';
import { useProfile } from '../../../hooks/use-profile';
import { supplierWorkflowState } from '../../../lib/workflow-state';

export default function SupplierEarnings() {
    const { user } = useAuth();
    const leadsQuery = useSupplierLeads(!!user);
    const profileQuery = useProfile(user?.id);
    const leads = leadsQuery.data || [];
    const quoted = leads.filter(item => supplierWorkflowState(item) === 'quote_submitted');
    const won = leads.filter(item => supplierWorkflowState(item) === 'won');
    const closed = leads.filter(item => ['won', 'closed'].includes(supplierWorkflowState(item)));
    const conversion = closed.length ? Math.round((won.length / closed.length) * 100) : 0;
    const loading = leadsQuery.isLoading || profileQuery.isLoading;
    const refreshing = leadsQuery.isRefetching || profileQuery.isRefetching;
    const refresh = () => {
        void Promise.all([leadsQuery.refetch(), profileQuery.refetch()]);
    };
    const creditsEnabled = profileQuery.data?.credit_system_enabled !== false;
    return <Screen><StatusBar style="light" /><SafeAreaView style={{ flex: 1 }} edges={['top']}><AppHeader title="Earnings" eyebrow="Supplier performance" />
        {loading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : leadsQuery.isError ? <ErrorState message={leadsQuery.error?.message} onRetry={() => leadsQuery.refetch()} /> : <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}><MetricTile label="Quotes sent" value={quoted.length} accent={Theme.colors.info} /><MetricTile label="Leads won" value={won.length} accent={Theme.colors.success} /><MetricTile label="Conversion" value={`${conversion}%`} accent={Theme.colors.primary} /></View>
            {creditsEnabled ? <><SectionTitle>Account balance</SectionTitle><View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: Theme.colors.border.default, paddingVertical: 18, marginBottom: 26, flexDirection: 'row', alignItems: 'center', gap: 12 }}><CircleDollarSign size={22} color={Theme.colors.primary} /><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 20 }}>{profileQuery.data?.wallet_balance || 0} credits</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 3 }}>Credit balance controlled by Yaar</Text></View></View></> : null}
            <SectionTitle>Recent outcomes</SectionTitle>{won.length ? won.slice(0, 5).map(item => <View key={item.route_id || item.id} style={{ minHeight: 58, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 10 }}><Trophy size={16} color={Theme.colors.success} /><View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{item.raw_message}</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 10, marginTop: 2 }}>{item.code}  /  Won</Text></View></View>) : <EmptyState icon={Clock3} title="No won leads yet" message="Won opportunities will appear here after buyers confirm your quote." />}
        </ScrollView>}
    </SafeAreaView></Screen>;
}
