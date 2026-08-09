import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, Inbox, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../components/providers/AuthProvider';
import { AppHeader, EmptyState, ErrorState, Screen, SegmentedControl, StatusBadge, WorkItemCard } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useSupplierLeads } from '../../../hooks/use-inquiries';
import { useProfile } from '../../../hooks/use-profile';
import { Inquiry } from '../../../types';

type Filter = 'new' | 'quoted' | 'won' | 'closed';
const EMPTY_LEADS: Inquiry[] = [];
function bucket(item: Inquiry, supplierId?: string): Filter {
    if (item.status === 'supplier_selected') return item.metadata_json?.confirmed_supplier_id === supplierId ? 'won' : 'closed';
    if (['closed', 'cancelled', 'expired'].includes(item.status) || item.route_status === 'declined') return 'closed';
    if (item.route_status === 'replied') return 'quoted';
    return 'new';
}
export default function SupplierLeads() {
    const router = useRouter();
    const { user } = useAuth();
    const query = useSupplierLeads();
    const profile = useProfile(user?.id);
    const supplierId = profile.data?.supplier_id;
    const items = query.data || EMPTY_LEADS;
    const [filter, setFilter] = useState<Filter>('new');
    const [search, setSearch] = useState('');
    const counts = useMemo(() => items.reduce<Record<Filter, number>>((out, item) => { out[bucket(item, supplierId)] += 1; return out; }, { new: 0, quoted: 0, won: 0, closed: 0 }), [items, supplierId]);
    const filtered = useMemo(() => { const term = search.trim().toLowerCase(); return items.filter(item => bucket(item, supplierId) === filter).filter(item => !term || [item.raw_message, item.code, item.location].some(value => value?.toLowerCase().includes(term))); }, [filter, items, search, supplierId]);
    return <Screen><StatusBar style="light" /><SafeAreaView style={{ flex: 1 }} edges={['top']}><AppHeader title="Leads" eyebrow="Supplier inbox" />
        <View style={{ paddingVertical: 14 }}><SegmentedControl value={filter} onChange={setFilter} options={[{ value: 'new', label: 'New', count: counts.new }, { value: 'quoted', label: 'Quoted', count: counts.quoted }, { value: 'won', label: 'Won', count: counts.won }, { value: 'closed', label: 'Closed', count: counts.closed }]} /></View>
        <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}><View style={{ height: 46, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' }}><Search size={17} color={Theme.colors.text.dim} /><TextInput value={search} onChangeText={setSearch} placeholder="Search matched leads" placeholderTextColor={Theme.colors.text.dim} style={{ flex: 1, paddingHorizontal: 10, color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '400', fontSize: 13 }} />{search ? <TouchableOpacity onPress={() => setSearch('')}><X size={16} color={Theme.colors.text.muted} /></TouchableOpacity> : null}</View></View>
        {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : <FlatList data={filtered} keyExtractor={item => item.route_id || item.id} refreshControl={<RefreshControl refreshing={query.isFetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} />} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 112, flexGrow: filtered.length ? 0 : 1 }} renderItem={({ item }) => <WorkItemCard title={item.raw_message} meta={[item.code, item.location].filter(Boolean).join('  /  ')} onPress={() => router.push(`/supplier/lead/${item.route_id}` as any)}><View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><StatusBadge label={filter === 'new' ? 'Response needed' : filter === 'quoted' ? 'Quote submitted' : filter === 'won' ? 'Won' : item.route_status || 'Closed'} tone={filter === 'new' ? 'action' : filter === 'quoted' ? 'routing' : filter === 'won' ? 'ready' : 'muted'} />{item.urgency ? <StatusBadge label={item.urgency} tone="action" /> : null}</View><View style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, marginTop: 12, paddingTop: 11 }}><Text style={{ flex: 1, color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>{filter === 'new' ? 'Open lead and respond' : filter === 'quoted' ? 'Track buyer decision' : 'View outcome'}</Text><ChevronRight size={16} color={Theme.colors.text.dim} /></View></WorkItemCard>} ListEmptyComponent={<EmptyState icon={Inbox} title="No leads here" message="Matched leads move between stages as you quote and buyers make decisions." />} />}
    </SafeAreaView></Screen>;
}
