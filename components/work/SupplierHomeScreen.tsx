import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Bell, ChevronRight, Clock3, PackageSearch, Trophy } from 'lucide-react-native';
import { RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { ActivityIndicator, Switch } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSupplierLeads } from '../../hooks/use-inquiries';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';
import { supplierWorkflowState, workflowLabel } from '../../lib/workflow-state';
import type { Inquiry } from '../../types';
import Theme from '../../constants/Theme';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import { BrandLogo } from './BrandLogo';
import { EmptyState, ErrorState, Screen, SectionTitle } from './DesignSystem';

function productTitle(item: Inquiry) {
    return String(item.metadata_json?.product_name || item.structured_json?.product || item.raw_message || 'Matched request');
}

function SupplierHeader({ name, onNotifications }: { name?: string | null; onNotifications: () => void }) {
    const initials = (name || 'Supplier').split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
    return <View style={{ minHeight: 84, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas }}>
        <BrandLogo size={42} />
        <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: Theme.colors.text.primary, fontSize: 15, fontWeight: '800' }}>{name || 'Supplier workspace'}</Text><Text style={{ color: Theme.colors.text.dim, fontSize: 11, marginTop: 3, fontWeight: '700', textTransform: 'uppercase' }}>Lead desk</Text></View>
        <TouchableOpacity accessibilityLabel="Open activity inbox" onPress={onNotifications} style={{ width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default }}><Bell size={19} color={Theme.colors.text.primary} /></TouchableOpacity>
        <View style={{ width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.colors.accentSoft }}><Text style={{ color: Theme.colors.accent, fontSize: 12, fontWeight: '900' }}>{initials}</Text></View>
    </View>;
}

export default function SupplierHomeScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const leadsQuery = useSupplierLeads(!!user);
    const profileQuery = useProfile(user?.id);
    const updateProfile = useUpdateProfile();
    const leads = leadsQuery.data || [];
    const newLeads = leads.filter(item => supplierWorkflowState(item) === 'response_needed');
    const orderedLeads = [...newLeads, ...leads.filter(item => supplierWorkflowState(item) !== 'response_needed')];
    const accepting = profileQuery.data?.accepting_leads !== false;

    const setAccepting = async (value: boolean) => {
        if (!user) return;
        try {
            await updateProfile.mutateAsync({ id: user.id, updates: { accepting_leads: value } });
            showToast({ message: value ? 'Matched leads are active.' : 'New lead matching is paused.', type: 'success' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not update lead availability', type: 'error' });
        }
    };

    const loading = leadsQuery.isLoading || profileQuery.isLoading;
    const refreshing = leadsQuery.isRefetching || profileQuery.isRefetching;
    const refresh = () => {
        void Promise.all([leadsQuery.refetch(), profileQuery.refetch()]);
    };
    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <SupplierHeader name={profileQuery.data?.business_name || user?.name} onNotifications={() => router.push('/supplier/(tabs)/inbox' as any)} />
        {loading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : leadsQuery.isError ? <ErrorState message={leadsQuery.error?.message} onRetry={() => leadsQuery.refetch()} /> : <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 116 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, gap: 12 }}><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontSize: 24, lineHeight: 29, fontWeight: '900' }}>{newLeads.length ? `${newLeads.length} lead${newLeads.length === 1 ? '' : 's'} need response` : 'Your lead desk is clear'}</Text><Text style={{ color: Theme.colors.text.muted, fontSize: 12, lineHeight: 17, marginTop: 5 }}>Matched requests from buyers in your service area</Text></View><View style={{ alignItems: 'center' }}><Switch value={accepting} onValueChange={setAccepting} disabled={updateProfile.isPending} color={Theme.colors.success} /><Text style={{ color: accepting ? Theme.colors.success : Theme.colors.text.dim, fontSize: 11, fontWeight: '700' }}>{accepting ? 'Available' : 'Paused'}</Text></View></View>

            <SectionTitle meta={`${leads.length} total`}>Lead queue</SectionTitle>
            <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}>
                {orderedLeads.slice(0, 8).map(item => {
                    const state = supplierWorkflowState(item);
                    const Icon = state === 'won' ? Trophy : state === 'quote_submitted' ? Clock3 : PackageSearch;
                    const color = state === 'won' ? Theme.colors.success : state === 'quote_submitted' ? Theme.colors.info : Theme.colors.primary;
                    const nextAction = state === 'response_needed' ? 'Review and quote' : state === 'quote_submitted' ? 'Waiting for buyer' : state === 'won' ? 'Coordinate fulfilment' : workflowLabel(item);
                    return <TouchableOpacity key={item.route_id || item.id} onPress={() => router.push(`/supplier/lead/${item.route_id}` as any)} style={{ minHeight: 84, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: `${color}12` }}><Icon size={18} color={color} /></View><View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={2} style={{ color: Theme.colors.text.primary, fontSize: 14, lineHeight: 19, fontWeight: '700' }}>{productTitle(item)}</Text><Text numberOfLines={1} style={{ color: Theme.colors.text.muted, fontSize: 12, marginTop: 3 }}>{item.structured_json?.quantity ? `${String(item.structured_json.quantity)} units  ·  ` : ''}{item.location || item.code || 'Matched request'}</Text><Text style={{ color, fontSize: 12, fontWeight: '800', marginTop: 4 }}>{nextAction}</Text></View><ChevronRight size={18} color={Theme.colors.text.dim} /></TouchableOpacity>;
                })}
            </View>
            {!leads.length ? <EmptyState icon={PackageSearch} title="No matched leads yet" message={accepting ? 'New buyer requests in your service area will appear here.' : 'Turn availability on when you are ready to receive matched requests.'} /> : null}
        </ScrollView>}
    </SafeAreaView></Screen>;
}
