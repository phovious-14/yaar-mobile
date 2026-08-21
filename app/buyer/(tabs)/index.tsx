import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, CheckCircle2, FileQuestion, MessageSquareQuote, PackageSearch, Plus, RotateCcw, Sparkles } from 'lucide-react-native';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../components/providers/AuthProvider';
import { useToast } from '../../../components/providers/ToastProvider';
import { AppHeader, EmptyState, ErrorState, MetricTile, Screen, SectionTitle, StatusBadge, WorkItemCard } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useBuyerRequests, useReorderInquiry, useWeeklySourcingDigest } from '../../../hooks/use-inquiries';
import { ResolvedLocationText } from '../../../hooks/use-resolved-address';
import { buyerWorkflowState, workflowLabel, workflowTone } from '../../../lib/workflow-state';

export default function BuyerHome() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const query = useBuyerRequests(!!user);
    const digestQuery = useWeeklySourcingDigest(!!user);
    const reorder = useReorderInquiry();
    const requests = query.data || [];
    const needsDetails = requests.filter(item => buyerWorkflowState(item) === 'needs_details');
    const quotesReady = requests.filter(item => buyerWorkflowState(item) === 'quotes_ready');
    const active = requests.filter(item => !['closed', 'cancelled', 'expired'].includes(buyerWorkflowState(item))).slice(0, 4);
    const buyAgain = requests.filter(item => ['confirmed', 'closed', 'expired'].includes(buyerWorkflowState(item))).slice(0, 3);
    const orderAgain = async (id: string) => {
        try {
            const draft = await reorder.mutateAsync(id);
            showToast({ message: 'Previous details copied. Review before sending.', type: 'success' });
            router.push(`/buyer/request/${draft.id}` as any);
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not create reorder draft', type: 'error' });
        }
    };
    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <AppHeader title="Home" eyebrow="Buyer sourcing" right={<StatusBadge label="Buyer" tone="muted" />} />
        {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
            <TouchableOpacity onPress={() => router.push('/buyer/(tabs)/new' as any)} activeOpacity={0.84} style={{ borderRadius: 8, backgroundColor: Theme.colors.foreground, padding: 18, marginBottom: 22 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 14 }}><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.background, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 6 }}>Start sourcing</Text><Text style={{ color: Theme.colors.background, fontFamily: 'System', fontWeight: '700', fontSize: 20, lineHeight: 26 }}>What do you need?</Text><Text style={{ color: '#4B5563', fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginTop: 5 }}>Describe it naturally. Yaar will structure the specifications.</Text></View><View style={{ width: 42, height: 42, borderRadius: 8, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}><Plus size={21} color="#FFFFFF" /></View></View>
            </TouchableOpacity>
            {digestQuery.data ? <View style={{ borderLeftWidth: 3, borderLeftColor: Theme.colors.accent, paddingLeft: 14, paddingVertical: 4, marginBottom: 24 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 5 }}><Sparkles size={15} color={Theme.colors.accent} /><Text style={{ color: Theme.colors.accent, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase' }}>This week</Text></View><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 17 }}>{digestQuery.data.title}</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginTop: 5 }}>{digestQuery.data.body}</Text></View> : null}
            {buyAgain.length ? <><SectionTitle meta="Previous requests">Buy again</SectionTitle><View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default, marginBottom: 24 }}>{buyAgain.map(item => <TouchableOpacity key={item.id} disabled={reorder.isPending} onPress={() => orderAgain(item.id)} style={{ minHeight: 66, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><RotateCcw size={18} color={Theme.colors.primary} /><View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{item.metadata_json?.product_name || item.raw_message}</Text><ResolvedLocationText value={[item.structured_json?.quantity, item.location].filter(Boolean).join('  /  ') || item.code} style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 2 }} /></View><Text style={{ color: Theme.colors.primary, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>Order again</Text></TouchableOpacity>)}</View></> : null}
            <SectionTitle>Action required</SectionTitle>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}><MetricTile label="Need specifications" value={needsDetails.length} accent={Theme.colors.primary} /><MetricTile label="Quotes ready" value={quotesReady.length} accent={Theme.colors.success} /><MetricTile label="Active requests" value={active.length} accent={Theme.colors.info} /></View>
            {(needsDetails.length || quotesReady.length) ? <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default, marginBottom: 26 }}>
                {needsDetails.length ? <TouchableOpacity onPress={() => router.push('/buyer/(tabs)/requests' as any)} style={{ minHeight: 62, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><FileQuestion size={18} color={Theme.colors.primary} /><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{needsDetails.length} request{needsDetails.length === 1 ? '' : 's'} need details</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 2 }}>Complete specifications before supplier routing</Text></View><ArrowRight size={17} color={Theme.colors.text.dim} /></TouchableOpacity> : null}
                {quotesReady.length ? <TouchableOpacity onPress={() => router.push('/buyer/(tabs)/requests' as any)} style={{ minHeight: 62, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><MessageSquareQuote size={18} color={Theme.colors.success} /><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{quotesReady.length} quote comparison{quotesReady.length === 1 ? '' : 's'} ready</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 2 }}>Compare supplier price, stock, MOQ, and ETA</Text></View><ArrowRight size={17} color={Theme.colors.text.dim} /></TouchableOpacity> : null}
            </View> : null}
            <SectionTitle meta="Latest activity">Active requests</SectionTitle>
            {active.length ? active.map(item => <WorkItemCard key={item.id} title={item.raw_message} meta={[item.code, item.location].filter(Boolean).join('  /  ')} onPress={() => router.push(`/buyer/request/${item.id}` as any)}><View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><StatusBadge label={workflowLabel(item)} tone={workflowTone(item)} />{item.quote_count ? <StatusBadge label={`${item.quote_count} quotes`} tone="ready" /> : null}</View></WorkItemCard>) : <EmptyState icon={PackageSearch} title="No active requests" message="Describe your first requirement and Yaar will guide you through the missing specifications." actionLabel="Create request" onAction={() => router.push('/buyer/(tabs)/new' as any)} />}
            {requests.some(item => buyerWorkflowState(item) === 'confirmed') ? <View style={{ marginTop: 8, flexDirection: 'row', gap: 9, alignItems: 'center' }}><CheckCircle2 size={16} color={Theme.colors.success} /><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11 }}>Confirmed suppliers remain available inside each request.</Text></View> : null}
        </ScrollView>}
    </SafeAreaView></Screen>;
}
