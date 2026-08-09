import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, Inbox, Plus, Search, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { AppHeader, ChannelBadge, EmptyState, ErrorState, Screen, SegmentedControl, StatusBadge, WorkItemCard, statusLabel, statusTone } from '../../components/work/DesignSystem';
import { useMyInquiries, useSupplierInquiries } from '../../hooks/use-inquiries';
import { useProfile } from '../../hooks/use-profile';
import Theme from '../../constants/Theme';
import { Inquiry } from '../../types';

type WorkFilter = 'action' | 'waiting' | 'ready' | 'confirmed' | 'closed';
const EMPTY_INQUIRIES: Inquiry[] = [];

function bucketFor(inquiry: Inquiry, supplierId?: string): WorkFilter {
    if (['closed', 'cancelled', 'expired'].includes(inquiry.status)) return 'closed';
    if (inquiry.status === 'supplier_selected') {
        const selectedSupplier = inquiry.metadata_json?.confirmed_supplier_id;
        return supplierId && selectedSupplier && selectedSupplier !== supplierId ? 'closed' : 'confirmed';
    }
    if (['quotes_ready', 'buyer_reviewing'].includes(inquiry.status)) return 'ready';
    if (supplierId) {
        if (inquiry.route_status === 'sent' || inquiry.status === 'quote_incomplete') return 'action';
        return 'waiting';
    }
    if (['draft_inquiry', 'missing_specs', 'ready_to_route', 'human_review'].includes(inquiry.status)) return 'action';
    return 'waiting';
}

function nextAction(inquiry: Inquiry, isSupplier: boolean, supplierId?: string) {
    if (isSupplier) {
        if (inquiry.status === 'supplier_selected') return inquiry.metadata_json?.confirmed_supplier_id === supplierId ? 'You won this request' : 'Another supplier was selected';
        if (inquiry.route_status === 'replied') return 'Quote submitted';
        if (inquiry.route_status === 'declined') return 'Declined';
        return 'Review lead and quote';
    }
    if (inquiry.status === 'missing_specs') return 'Add missing specifications';
    if (['ready_to_route', 'human_review'].includes(inquiry.status)) return 'Review and approve specs';
    if (['quotes_ready', 'buyer_reviewing'].includes(inquiry.status)) return 'Compare supplier quotes';
    if (inquiry.status === 'supplier_selected') return 'View confirmed supplier';
    if (['closed', 'cancelled', 'expired'].includes(inquiry.status)) return 'View history';
    return 'Waiting for supplier quotes';
}

function WorkRow({ inquiry, isSupplier, supplierId, onPress }: { inquiry: Inquiry; isSupplier: boolean; supplierId?: string; onPress: () => void }) {
    const count = inquiry.quote_count || 0;
    const date = inquiry.created_at ? new Date(inquiry.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';
    return (
        <WorkItemCard title={inquiry.raw_message} meta={[inquiry.code, inquiry.location, date].filter(Boolean).join('  /  ')} onPress={onPress}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <StatusBadge label={statusLabel(inquiry.status)} tone={statusTone(inquiry.status)} />
                <ChannelBadge channel={inquiry.source_channel} />
                {!isSupplier && count > 0 ? <StatusBadge label={`${count} ${count === 1 ? 'quote' : 'quotes'}`} tone="ready" /> : null}
                {inquiry.urgency ? <StatusBadge label={inquiry.urgency} tone="action" /> : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, paddingTop: 11 }}>
                <Text style={{ flex: 1, fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.secondary, fontSize: 11 }}>{nextAction(inquiry, isSupplier, supplierId)}</Text>
                <ChevronRight size={16} color={Theme.colors.text.dim} />
            </View>
        </WorkItemCard>
    );
}

export default function WorkScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { data: profile } = useProfile(user?.id);
    const isSupplier = user?.role === 'supplier';
    const buyerQuery = useMyInquiries(!isSupplier && !!user);
    const supplierQuery = useSupplierInquiries(isSupplier && !!user);
    const query = isSupplier ? supplierQuery : buyerQuery;
    const inquiries = query.data || EMPTY_INQUIRIES;
    const [filter, setFilter] = useState<WorkFilter>('action');
    const [search, setSearch] = useState('');
    const counts = useMemo(() => inquiries.reduce<Record<WorkFilter, number>>((result, inquiry) => { result[bucketFor(inquiry, profile?.supplier_id)] += 1; return result; }, { action: 0, waiting: 0, ready: 0, confirmed: 0, closed: 0 }), [inquiries, profile?.supplier_id]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return inquiries.filter(inquiry => bucketFor(inquiry, profile?.supplier_id) === filter).filter(inquiry => !term || [inquiry.raw_message, inquiry.code, inquiry.location, inquiry.status].some(value => value?.toLowerCase().includes(term)));
    }, [filter, inquiries, profile?.supplier_id, search]);
    const filters = [
        { value: 'action' as const, label: 'Needs action', count: counts.action },
        { value: 'waiting' as const, label: 'Waiting', count: counts.waiting },
        { value: 'ready' as const, label: 'Quotes ready', count: counts.ready },
        { value: 'confirmed' as const, label: 'Confirmed', count: counts.confirmed },
        { value: 'closed' as const, label: 'Closed', count: counts.closed },
    ];
    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <AppHeader title="Work" eyebrow={isSupplier ? 'Supplier queue' : 'Buyer queue'} right={<StatusBadge label={isSupplier ? 'Supplier' : 'Buyer'} tone={isSupplier ? 'routing' : 'muted'} />} />
                <View style={{ paddingVertical: 14 }}><SegmentedControl value={filter} options={filters} onChange={setFilter} /></View>
                <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}><View style={{ height: 46, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' }}><Search size={17} color={Theme.colors.text.dim} /><TextInput value={search} onChangeText={setSearch} placeholder="Search requests" placeholderTextColor={Theme.colors.text.dim} style={{ flex: 1, paddingHorizontal: 10, color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '400', fontSize: 13 }} />{search ? <TouchableOpacity onPress={() => setSearch('')} hitSlop={10}><X size={16} color={Theme.colors.text.muted} /></TouchableOpacity> : null}</View></View>
                {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : <FlatList data={filtered} keyExtractor={item => item.id} renderItem={({ item }) => <WorkRow inquiry={item} isSupplier={isSupplier} supplierId={profile?.supplier_id} onPress={() => router.push(`/inquiry/${item.id}` as any)} />} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 112, flexGrow: filtered.length ? 0 : 1 }} refreshControl={<RefreshControl refreshing={query.isFetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} />} ListEmptyComponent={<EmptyState icon={Inbox} title={search ? 'No matching requests' : isSupplier && filter === 'action' ? 'No leads need attention' : 'Nothing in this stage'} message={search ? 'Try a different product, location, or request code.' : isSupplier ? 'New matched leads will appear here when buyer specifications are ready.' : 'Requests move here automatically as suppliers respond.'} actionLabel={!isSupplier && filter === 'action' && !search ? 'Create request' : undefined} onAction={!isSupplier ? () => router.push('/(tabs)/new' as any) : undefined} />} />}
                {!isSupplier ? <TouchableOpacity accessibilityLabel="Create sourcing request" onPress={() => router.push('/(tabs)/new' as any)} style={{ position: 'absolute', right: 20, bottom: 100, width: 48, height: 48, borderRadius: 8, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}><Plus size={22} color="#FFFFFF" /></TouchableOpacity> : null}
            </SafeAreaView>
        </Screen>
    );
}
