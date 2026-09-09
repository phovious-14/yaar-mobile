import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Bell, Clock3, MapPin, PackageSearch, Send, Trophy } from 'lucide-react-native';
import { ActivityIndicator, RefreshControl, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSupplierLeads } from '../../hooks/use-inquiries';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';
import { ResolvedLocationText } from '../../hooks/use-resolved-address';
import { supplierWorkflowState, workflowLabel, workflowTone } from '../../lib/workflow-state';
import type { Inquiry } from '../../types';
import Theme from '../../constants/Theme';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import { EmptyState, ErrorState, Screen, SectionTitle, StatusBadge } from './DesignSystem';
import { LiveProgress } from './LiveWork';

function productTitle(item: Inquiry) {
    return String(item.metadata_json?.product_name || item.structured_json?.product || item.raw_message || 'Matched request');
}

function SupplierHeader({ name, onNotifications }: { name?: string | null; onNotifications: () => void }) {
    const initials = (name || 'Supplier').split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
    return <View style={{ minHeight: 84, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas }}>
        <View style={{ width: 42, height: 42, borderRadius: 8, backgroundColor: Theme.colors.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900' }}>Y</Text></View>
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
    const quoted = leads.filter(item => supplierWorkflowState(item) === 'quote_submitted');
    const won = leads.filter(item => supplierWorkflowState(item) === 'won');
    const priority = newLeads[0] || quoted[0];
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
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18, gap: 12 }}><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontSize: 31, lineHeight: 36, fontWeight: '900' }}>Today</Text><Text style={{ color: newLeads.length ? Theme.colors.primary : Theme.colors.text.muted, fontSize: 12, marginTop: 5, fontWeight: '600' }}>{newLeads.length ? `${newLeads.length} matched lead${newLeads.length === 1 ? '' : 's'} need a response` : 'Your lead desk is clear'}</Text></View><View style={{ minHeight: 46, paddingLeft: 12, paddingRight: 2, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, flexDirection: 'row', alignItems: 'center', gap: 9 }}><Text style={{ color: accepting ? Theme.colors.success : Theme.colors.text.dim, fontSize: 11, fontWeight: '800' }}>{accepting ? 'Available' : 'Paused'}</Text><Switch value={accepting} onValueChange={setAccepting} disabled={updateProfile.isPending} trackColor={{ false: Theme.colors.border.medium, true: 'rgba(21,128,61,0.34)' }} thumbColor={accepting ? Theme.colors.success : Theme.colors.text.dim} /></View></View>

            <View style={{ flexDirection: 'row', borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, marginBottom: 18 }}>
                {[{ label: 'Need response', value: newLeads.length, color: Theme.colors.primary }, { label: 'Quoted', value: quoted.length, color: Theme.colors.info }, { label: 'Won', value: won.length, color: Theme.colors.success }].map((metric, index) => <View key={metric.label} style={{ flex: 1, minHeight: 62, justifyContent: 'center', paddingHorizontal: 10, borderRightWidth: index < 2 ? 1 : 0, borderRightColor: Theme.colors.border.subtle }}><Text style={{ color: metric.color, fontSize: 20, fontWeight: '900' }}>{metric.value}</Text><Text numberOfLines={1} style={{ color: Theme.colors.text.dim, fontSize: 10, marginTop: 2, fontWeight: '800', textTransform: 'uppercase' }}>{metric.label}</Text></View>)}
            </View>

            {priority ? <View style={{ backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: supplierWorkflowState(priority) === 'response_needed' ? 'rgba(244,81,30,0.30)' : Theme.colors.border.default, borderRadius: 8, padding: 18, marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><View style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: supplierWorkflowState(priority) === 'response_needed' ? Theme.colors.primary : Theme.colors.info }} /><Text style={{ color: supplierWorkflowState(priority) === 'response_needed' ? Theme.colors.primary : Theme.colors.info, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }}>{supplierWorkflowState(priority) === 'response_needed' ? 'Priority lead' : 'Active quote'}</Text></View><Text numberOfLines={2} style={{ color: Theme.colors.text.primary, fontSize: 20, lineHeight: 26, fontWeight: '800' }}>{productTitle(priority)}</Text><Text style={{ color: Theme.colors.text.muted, fontSize: 11, marginTop: 6 }}>{priority.code || 'Yaar request'}{priority.structured_json?.quantity ? `  /  ${String(priority.structured_json.quantity)} units` : ''}</Text></View><StatusBadge label={workflowLabel(priority)} tone={workflowTone(priority)} /></View>
                <LiveProgress steps={[
                    { label: 'Matched', complete: true },
                    { label: 'Quote sent', complete: supplierWorkflowState(priority) !== 'response_needed', active: supplierWorkflowState(priority) === 'response_needed' },
                    { label: 'Buyer decision', complete: supplierWorkflowState(priority) === 'won', active: supplierWorkflowState(priority) === 'quote_submitted' },
                ]} />
                {priority.location ? <View style={{ minHeight: 38, marginTop: 8, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: Theme.colors.elevated, borderRadius: 6 }}><MapPin size={14} color={Theme.colors.accent} /><ResolvedLocationText value={priority.location} numberOfLines={1} style={{ flex: 1, color: Theme.colors.text.secondary, fontSize: 11 }} /></View> : null}
                <TouchableOpacity onPress={() => router.push(`/supplier/lead/${priority.route_id}` as any)} activeOpacity={0.82} style={{ minHeight: 52, marginTop: 14, borderRadius: 8, paddingHorizontal: 16, backgroundColor: supplierWorkflowState(priority) === 'response_needed' ? Theme.colors.primary : Theme.colors.info, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Send size={17} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '900' }}>{supplierWorkflowState(priority) === 'response_needed' ? 'Review and quote' : 'Track buyer decision'}</Text></TouchableOpacity>
            </View> : <EmptyState icon={PackageSearch} title="No active matched leads" message={accepting ? 'New requests matching your exact stock combinations and service area will appear here.' : 'Turn availability on when you are ready to receive matched leads.'} />}

            <SectionTitle meta="Latest activity">Lead queue</SectionTitle>
            <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}>
                {leads.slice(0, 6).map(item => {
                    const state = supplierWorkflowState(item);
                    const Icon = state === 'won' ? Trophy : state === 'quote_submitted' ? Clock3 : PackageSearch;
                    const color = state === 'won' ? Theme.colors.success : state === 'quote_submitted' ? Theme.colors.info : Theme.colors.primary;
                    return <TouchableOpacity key={item.route_id || item.id} onPress={() => router.push(`/supplier/lead/${item.route_id}` as any)} style={{ minHeight: 76, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: `${color}12` }}><Icon size={18} color={color} /></View><View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: Theme.colors.text.primary, fontSize: 14, fontWeight: '700' }}>{productTitle(item)}</Text><Text numberOfLines={1} style={{ color: Theme.colors.text.dim, fontSize: 11, marginTop: 4 }}>{item.code || 'Lead'}{item.location ? `  /  ${item.location}` : ''}</Text></View><StatusBadge label={workflowLabel(item)} tone={workflowTone(item)} /></TouchableOpacity>;
                })}
            </View>
        </ScrollView>}
    </SafeAreaView></Screen>;
}
