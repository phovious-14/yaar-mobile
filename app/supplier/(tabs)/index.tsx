import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, Clock3, PackageSearch, Send, Trophy } from 'lucide-react-native';
import { ActivityIndicator, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../components/providers/AuthProvider';
import { useToast } from '../../../components/providers/ToastProvider';
import { AppHeader, EmptyState, ErrorState, MetricTile, Screen, SectionTitle, StatusBadge, WorkItemCard } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useSupplierLeads } from '../../../hooks/use-inquiries';
import { useProfile, useUpdateProfile } from '../../../hooks/use-profile';

export default function SupplierHome() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const leadsQuery = useSupplierLeads(!!user);
    const profileQuery = useProfile(user?.id);
    const updateProfile = useUpdateProfile();
    const leads = leadsQuery.data || [];
    const supplierId = profileQuery.data?.supplier_id;
    const newLeads = leads.filter(item => item.route_status === 'sent' && !['supplier_selected', 'closed', 'cancelled', 'expired'].includes(item.status));
    const quoted = leads.filter(item => item.route_status === 'replied');
    const won = leads.filter(item => item.status === 'supplier_selected' && item.metadata_json?.confirmed_supplier_id === supplierId);
    const priority = newLeads.slice(0, 4);
    const accepting = profileQuery.data?.accepting_leads !== false;
    const setAccepting = async (value: boolean) => {
        if (!user) return;
        try { await updateProfile.mutateAsync({ id: user.id, updates: { accepting_leads: value } }); showToast({ message: value ? 'You are receiving matched leads.' : 'New lead matching is paused.', type: 'success' }); }
        catch (error: any) { showToast({ message: error?.message || 'Could not update lead availability', type: 'error' }); }
    };
    const loading = leadsQuery.isLoading || profileQuery.isLoading;
    return <Screen><StatusBar style="light" /><SafeAreaView style={{ flex: 1 }} edges={['top']}><AppHeader title="Home" eyebrow="Supplier operations" right={<StatusBadge label="Supplier" tone="routing" />} />
        {loading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : leadsQuery.isError ? <ErrorState message={leadsQuery.error?.message} onRetry={() => leadsQuery.refetch()} /> : <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
            <View style={{ minHeight: 64, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Theme.colors.border.default, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 }}><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>Receiving matched leads</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 3 }}>{accepting ? 'Your catalog is active for supplier routing' : 'Lead matching is currently paused'}</Text></View><Switch value={accepting} onValueChange={setAccepting} disabled={updateProfile.isPending} trackColor={{ false: Theme.colors.elevated, true: 'rgba(16,185,129,0.45)' }} thumbColor={accepting ? Theme.colors.success : Theme.colors.text.dim} /></View>
            <SectionTitle>Today</SectionTitle><View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}><MetricTile label="New leads" value={newLeads.length} accent={Theme.colors.primary} /><MetricTile label="Quotes sent" value={quoted.length} accent={Theme.colors.info} /><MetricTile label="Won" value={won.length} accent={Theme.colors.success} /></View>
            <SectionTitle meta="Highest priority">Lead inbox</SectionTitle>
            {priority.length ? priority.map(item => <WorkItemCard key={item.route_id || item.id} title={item.raw_message} meta={[item.code, item.location].filter(Boolean).join('  /  ')} onPress={() => router.push(`/supplier/lead/${item.route_id}` as any)}><View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><StatusBadge label="New lead" tone="action" />{item.urgency ? <StatusBadge label={item.urgency} tone="action" /> : null}</View><View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, paddingTop: 11 }}><Text style={{ flex: 1, color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>Review specifications and submit quote</Text><ArrowRight size={16} color={Theme.colors.text.dim} /></View></WorkItemCard>) : <EmptyState icon={PackageSearch} title="No new matched leads" message={accepting ? 'New buyer requests matching your catalog and service area will appear here.' : 'Turn on lead availability when you are ready to receive new work.'} />}
            {quoted.length ? <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: Theme.colors.border.default, paddingTop: 18 }}><View style={{ flexDirection: 'row', gap: 9, alignItems: 'center', marginBottom: 10 }}><Send size={16} color={Theme.colors.info} /><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{quoted.length} submitted quote{quoted.length === 1 ? '' : 's'}</Text></View><TouchableOpacity onPress={() => router.push('/supplier/(tabs)/leads' as any)} style={{ minHeight: 42, flexDirection: 'row', alignItems: 'center' }}><Clock3 size={15} color={Theme.colors.text.dim} /><Text style={{ flex: 1, color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginLeft: 8 }}>Track pending, won, and closed opportunities</Text><ArrowRight size={16} color={Theme.colors.text.dim} /></TouchableOpacity></View> : null}
            {won.length ? <View style={{ marginTop: 8, flexDirection: 'row', gap: 8, alignItems: 'center' }}><Trophy size={15} color={Theme.colors.success} /><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11 }}>Won leads appear in Earnings and Lead history.</Text></View> : null}
        </ScrollView>}
    </SafeAreaView></Screen>;
}
