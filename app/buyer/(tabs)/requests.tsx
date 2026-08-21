import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, Inbox, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, ChannelBadge, EmptyState, ErrorState, Screen, SegmentedControl, StatusBadge, WorkItemCard } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useBuyerRequests } from '../../../hooks/use-inquiries';
import { buyerWorkflowState, workflowLabel, workflowTone } from '../../../lib/workflow-state';
import { Inquiry } from '../../../types';

type Filter = 'action' | 'waiting' | 'quotes' | 'confirmed' | 'closed';
const EMPTY_REQUESTS: Inquiry[] = [];
function bucket(item: Inquiry): Filter {
    const state = buyerWorkflowState(item);
    if (['closed', 'cancelled', 'expired'].includes(state)) return 'closed';
    if (state === 'confirmed') return 'confirmed';
    if (state === 'quotes_ready') return 'quotes';
    if (['needs_details', 'ready_to_send'].includes(state)) return 'action';
    return 'waiting';
}
function action(item: Inquiry) {
    if (item.next_action) return item.next_action;
    const state = buyerWorkflowState(item);
    if (state === 'needs_details') return 'Complete missing specifications';
    if (state === 'ready_to_send') return 'Review and approve';
    if (state === 'team_review') return 'Yaar team is reviewing this request';
    if (state === 'quotes_ready') return 'Compare supplier quotes';
    if (state === 'confirmed') return 'View confirmed supplier';
    return bucket(item) === 'closed' ? 'View request history' : 'Waiting for supplier quotes';
}
export default function BuyerRequests() {
    const router = useRouter();
    const query = useBuyerRequests();
    const items = query.data || EMPTY_REQUESTS;
    const [filter, setFilter] = useState<Filter>('action');
    const [search, setSearch] = useState('');
    const counts = useMemo(() => items.reduce<Record<Filter, number>>((out, item) => { out[bucket(item)] += 1; return out; }, { action: 0, waiting: 0, quotes: 0, confirmed: 0, closed: 0 }), [items]);
    const filtered = useMemo(() => { const term = search.trim().toLowerCase(); return items.filter(item => bucket(item) === filter).filter(item => !term || [item.raw_message, item.code, item.location].some(value => value?.toLowerCase().includes(term))); }, [filter, items, search]);
    return <Screen><StatusBar style="light" /><SafeAreaView style={{ flex: 1 }} edges={['top']}><AppHeader title="Requests" eyebrow="Buyer work queue" />
        <View style={{ paddingVertical: 14 }}><SegmentedControl value={filter} onChange={setFilter} options={[{ value: 'action', label: 'Action', count: counts.action }, { value: 'waiting', label: 'Waiting', count: counts.waiting }, { value: 'quotes', label: 'Quotes', count: counts.quotes }, { value: 'confirmed', label: 'Confirmed', count: counts.confirmed }, { value: 'closed', label: 'Closed', count: counts.closed }]} /></View>
        <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}><View style={{ height: 46, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' }}><Search size={17} color={Theme.colors.text.dim} /><TextInput value={search} onChangeText={setSearch} placeholder="Search requests" placeholderTextColor={Theme.colors.text.dim} style={{ flex: 1, paddingHorizontal: 10, color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '400', fontSize: 13 }} />{search ? <TouchableOpacity onPress={() => setSearch('')}><X size={16} color={Theme.colors.text.muted} /></TouchableOpacity> : null}</View></View>
        {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : <FlatList data={filtered} keyExtractor={item => item.id} refreshControl={<RefreshControl refreshing={query.isFetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} />} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 112, flexGrow: filtered.length ? 0 : 1 }} renderItem={({ item }) => <WorkItemCard title={item.raw_message} meta={[item.code, item.location].filter(Boolean).join('  /  ')} onPress={() => router.push(`/buyer/request/${item.id}` as any)}><View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><StatusBadge label={workflowLabel(item)} tone={workflowTone(item)} /><ChannelBadge channel={item.source_channel} />{item.quote_count ? <StatusBadge label={`${item.quote_count} quotes`} tone="ready" /> : null}</View><View style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, marginTop: 12, paddingTop: 11 }}><Text style={{ flex: 1, color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>{action(item)}</Text><ChevronRight size={16} color={Theme.colors.text.dim} /></View></WorkItemCard>} ListEmptyComponent={<EmptyState icon={Inbox} title="No requests here" message="Requests move between stages automatically as specifications and quotes change." />} />}
    </SafeAreaView></Screen>;
}
