import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Bell, CheckCircle2, FileQuestion, MapPin, MessageSquareQuote, PackageSearch, Plus, Sparkles } from 'lucide-react-native';
import { ActivityIndicator, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBuyerRequests } from '../../hooks/use-inquiries';
import { ResolvedLocationText } from '../../hooks/use-resolved-address';
import { buyerWorkflowState, workflowLabel, workflowTone } from '../../lib/workflow-state';
import type { Inquiry, WorkflowState } from '../../types';
import Theme from '../../constants/Theme';
import { useAuth } from '../providers/AuthProvider';
import { BrandLogo } from './BrandLogo';
import { EmptyState, ErrorState, Screen, SectionTitle, StatusBadge } from './DesignSystem';
import { ActionRow, LiveProgress, type ProgressStep } from './LiveWork';

const TERMINAL_STATES: WorkflowState[] = ['closed', 'cancelled', 'expired'];

function productTitle(item: Inquiry) {
    return String(item.metadata_json?.product_name || item.structured_json?.product || item.raw_message || 'Sourcing request');
}

function progressFor(item: Inquiry): ProgressStep[] {
    const state = buyerWorkflowState(item);
    const stage = ({ needs_details: 0, team_review: 0, ready_to_send: 0, matching: 1, no_suppliers_found: 1, quotes_ready: 2, confirmed: 3 } as Partial<Record<WorkflowState, number>>)[state] ?? 0;
    return ['Request ready', 'Suppliers matched', 'Quotes received', 'Supplier confirmed'].map((label, index) => ({
        label,
        complete: state === 'confirmed' || index < stage,
        active: state !== 'confirmed' && index === stage,
    }));
}

function actionLabel(item: Inquiry) {
    const state = buyerWorkflowState(item);
    if (state === 'needs_details') return 'Complete specifications';
    if (state === 'team_review') return 'View review status';
    if (state === 'ready_to_send') return 'Review and send';
    if (state === 'no_suppliers_found') return 'Review unmatched request';
    if (state === 'quotes_ready') return `Compare ${item.quote_count || ''} quote${item.quote_count === 1 ? '' : 's'}`.replace('  ', ' ');
    if (state === 'confirmed') return 'View confirmed supplier';
    return 'Track request';
}

function BuyerHeader({ name, onNotifications }: { name?: string | null; onNotifications: () => void }) {
    const initials = (name || 'Buyer').split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
    return <View style={{ minHeight: 84, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas }}>
        <BrandLogo size={42} />
        <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: Theme.colors.text.primary, fontSize: 15, fontWeight: '800' }}>{name || 'Buyer workspace'}</Text><Text style={{ color: Theme.colors.text.dim, fontSize: 11, marginTop: 3, fontWeight: '700', textTransform: 'uppercase' }}>Sourcing desk</Text></View>
        <TouchableOpacity accessibilityLabel="Open activity inbox" onPress={onNotifications} style={{ width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default }}><Bell size={19} color={Theme.colors.text.primary} /></TouchableOpacity>
        <View style={{ width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.colors.primarySoft }}><Text style={{ color: Theme.colors.primary, fontSize: 12, fontWeight: '900' }}>{initials}</Text></View>
    </View>;
}

export default function BuyerHomeScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const query = useBuyerRequests(!!user);
    const requests = query.data || [];
    const active = requests.filter(item => !TERMINAL_STATES.includes(buyerWorkflowState(item)));
    const priority = active.find(item => buyerWorkflowState(item) === 'quotes_ready') || active.find(item => buyerWorkflowState(item) === 'no_suppliers_found') || active.find(item => buyerWorkflowState(item) === 'needs_details') || active[0];
    const needsDetails = active.filter(item => ['needs_details', 'no_suppliers_found'].includes(buyerWorkflowState(item)));
    const quotesReady = active.filter(item => buyerWorkflowState(item) === 'quotes_ready');
    const attentionCount = needsDetails.length + quotesReady.length;

    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <BuyerHeader name={user?.name} onNotifications={() => router.push('/buyer/(tabs)/inbox' as any)} />
        {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : <ScrollView refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 116 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18 }}><View style={{ flex: 1, paddingRight: 14 }}><Text style={{ color: Theme.colors.text.primary, fontSize: 31, lineHeight: 36, fontWeight: '900' }}>Today</Text><Text style={{ color: attentionCount ? Theme.colors.accent : Theme.colors.text.muted, fontSize: 12, marginTop: 5, fontWeight: '600' }}>{attentionCount ? `${attentionCount} action${attentionCount === 1 ? '' : 's'} need your attention` : 'Your sourcing work is on track'}</Text></View><TouchableOpacity onPress={() => router.push('/buyer/(tabs)/new' as any)} style={{ minHeight: 46, borderRadius: 8, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: Theme.colors.primary }}><Plus size={17} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>New</Text></TouchableOpacity></View>

            <View style={{ flexDirection: 'row', borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, marginBottom: 18 }}>
                {[{ label: 'Action', value: needsDetails.length, color: Theme.colors.primary }, { label: 'Quotes', value: quotesReady.length, color: Theme.colors.success }, { label: 'Active', value: active.length, color: Theme.colors.accent }].map((metric, index) => <View key={metric.label} style={{ flex: 1, minHeight: 62, paddingHorizontal: 12, justifyContent: 'center', borderRightWidth: index < 2 ? 1 : 0, borderRightColor: Theme.colors.border.subtle }}><Text style={{ color: metric.color, fontSize: 20, fontWeight: '900' }}>{metric.value}</Text><Text style={{ color: Theme.colors.text.dim, fontSize: 10, marginTop: 2, fontWeight: '800', textTransform: 'uppercase' }}>{metric.label}</Text></View>)}
            </View>

            {priority ? <View style={{ backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default, borderRadius: 8, padding: 18, marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><View style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: Theme.colors.accent }} /><Text style={{ color: Theme.colors.accent, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }}>Live request</Text></View><Text numberOfLines={2} style={{ color: Theme.colors.text.primary, fontSize: 20, lineHeight: 26, fontWeight: '800' }}>{productTitle(priority)}</Text><Text style={{ color: Theme.colors.text.muted, fontSize: 11, marginTop: 6 }}>{priority.code || 'Yaar request'}{priority.structured_json?.quantity ? `  /  ${String(priority.structured_json.quantity)} units` : ''}</Text></View><StatusBadge label={workflowLabel(priority)} tone={workflowTone(priority)} /></View>
                <LiveProgress steps={progressFor(priority)} />
                {priority.location ? <View style={{ minHeight: 38, marginTop: 8, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: Theme.colors.elevated, borderRadius: 6 }}><MapPin size={14} color={Theme.colors.accent} /><ResolvedLocationText value={priority.location} numberOfLines={1} style={{ flex: 1, color: Theme.colors.text.secondary, fontSize: 11 }} /></View> : null}
                <TouchableOpacity onPress={() => router.push(`/buyer/request/${priority.id}` as any)} activeOpacity={0.82} style={{ minHeight: 52, marginTop: 14, borderRadius: 8, paddingHorizontal: 16, backgroundColor: Theme.colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Sparkles size={17} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '900' }}>{actionLabel(priority)}</Text></TouchableOpacity>
            </View> : <EmptyState icon={PackageSearch} title="Start your first request" message="Tell Yaar what you need. The app will collect specifications and coordinate supplier matching." actionLabel="Create request" onAction={() => router.push('/buyer/(tabs)/new' as any)} />}

            {attentionCount ? <View style={{ marginBottom: 24 }}><SectionTitle meta={`${attentionCount} open`}>Needs attention</SectionTitle><View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}>
                {needsDetails.slice(0, 2).map(item => { const unmatched = buyerWorkflowState(item) === 'no_suppliers_found'; return <ActionRow key={`spec-${item.id}`} icon={unmatched ? PackageSearch : FileQuestion} tone="action" title={unmatched ? `No supplier found for ${productTitle(item)}` : `Complete ${productTitle(item)} details`} detail={unmatched ? 'Review the request details or delivery area to improve the match.' : item.next_action || 'Required specifications are still missing.'} onPress={() => router.push(`/buyer/request/${item.id}` as any)} />; })}
                {quotesReady.slice(0, 2).map(item => <ActionRow key={`quote-${item.id}`} icon={MessageSquareQuote} tone="success" title={`${item.quote_count || ''} quote${item.quote_count === 1 ? '' : 's'} ready to compare`.trim()} detail={`${item.code || 'Request'} has supplier responses waiting.`} onPress={() => router.push(`/buyer/request/${item.id}` as any)} />)}
            </View></View> : null}

            <SectionTitle meta="Latest activity">Recent requests</SectionTitle>
            <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}>
                {requests.slice(0, 5).map(item => <TouchableOpacity key={item.id} onPress={() => router.push(`/buyer/request/${item.id}` as any)} style={{ minHeight: 74, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(21,101,192,0.08)' }}><PackageSearch size={18} color={Theme.colors.info} /></View><View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: Theme.colors.text.primary, fontSize: 14, fontWeight: '700' }}>{productTitle(item)}</Text><Text numberOfLines={1} style={{ color: Theme.colors.text.dim, fontSize: 11, marginTop: 4 }}>{item.code || 'Request'}{item.quote_count ? `  /  ${item.quote_count} quote${item.quote_count === 1 ? '' : 's'}` : ''}</Text></View><StatusBadge label={workflowLabel(item)} tone={workflowTone(item)} /></TouchableOpacity>)}
            </View>
            {requests.some(item => buyerWorkflowState(item) === 'confirmed') ? <View style={{ marginTop: 18, flexDirection: 'row', gap: 9, alignItems: 'center' }}><CheckCircle2 size={16} color={Theme.colors.success} /><Text style={{ color: Theme.colors.text.muted, fontSize: 11 }}>Confirmed supplier details stay inside each request.</Text></View> : null}
        </ScrollView>}
    </SafeAreaView></Screen>;
}
