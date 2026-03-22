import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { AlertCircle, CheckCircle, ChevronDown, ChevronUp, Clock, CreditCard, Eye, User, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useDropApplications } from '../../hooks/use-applications';
import { useMyDrops } from '../../hooks/use-drops';
import { isInDateRange } from '../../lib/date-utils';
import { Drop } from '../../types';
import { useAuth } from '../providers/AuthProvider';

// ─── Props ─────────────────
export interface HostDropManagerProps {
    searchQuery: string;
    typeFilter: string;
    dateRange: string;
    paidFilter: 'all' | 'paid' | 'unpaid';
    onStatsUpdate?: (stats: { posted: number; earned: number; escrow: number }) => void;
}

// ─── Colors ─────────────────
const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#000', bg: '#fff', border: '#000', label: 'WORK' },
    Instant: { accent: '#FF5733', bg: '#fff', border: '#000', label: 'INSTANT' },
    Hire: { accent: '#000', bg: '#fff', border: '#000', label: 'JOB' },
};

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: any }> = {
    open: { color: '#000', bg: '#fff', icon: Clock },
    active: { color: '#000', bg: '#FF5733', icon: AlertCircle },
    completed: { color: '#000', bg: '#fff', icon: CheckCircle },
    cancelled: { color: '#000', bg: '#fff', icon: X },
};

// ─── Single Drop Management Card ─────────────────
function DropManageCard({ drop }: { drop: Drop }) {
    const [expanded, setExpanded] = useState(false);
    const { data: applicants = [], isLoading: fetchingApps } = useDropApplications(drop.id);

    const router = useRouter();
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const isExpired = drop.status === 'open' && drop.scheduled_at && new Date(new Date(drop.scheduled_at).getTime() + 3600000) < new Date();
    const statusCfg = isExpired
        ? { color: '#FF5733', bg: '#fff', icon: AlertCircle }
        : (STATUS_CONFIG[drop.status] || STATUS_CONFIG['open']);
    const StatusIcon = statusCfg.icon;
    const createdAt = drop.created_at ? new Date(drop.created_at) : null;

    return (
        <View style={{
            backgroundColor: '#fff', borderRadius: 0,
            borderWidth: 2, borderColor: '#000',
            marginBottom: 16, overflow: 'hidden'
        }}>
            <View style={{ height: 4, backgroundColor: isExpired ? '#FF5733' : colors.accent }} />
            <View style={{ padding: 16 }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setExpanded(!expanded)}
                    style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}
                >
                    <View style={{ flex: 1, marginRight: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                            <View style={{
                                paddingHorizontal: 6, paddingVertical: 2, borderRadius: 0,
                                backgroundColor: colors.accent === '#000' ? '#000' : '#FF5733', borderWidth: 1, borderColor: '#000',
                            }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent === '#000' ? '#fff' : '#000', fontSize: 8, letterSpacing: 1 }}>{colors.label}</Text>
                            </View>
                            <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: 3,
                                paddingHorizontal: 6, paddingVertical: 2, borderRadius: 0, backgroundColor: statusCfg.bg,
                                borderWidth: 1, borderColor: '#000'
                            }}>
                                <StatusIcon size={8} color="#000" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                                    {isExpired ? 'EXPIRED' : drop.status}
                                </Text>
                            </View>
                        </View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16, textTransform: 'uppercase' }} numberOfLines={1}>{drop.title}</Text>
                        {createdAt && (
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, marginTop: 4, textTransform: 'uppercase' }}>
                                CREATED: {createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </Text>
                        )}
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24, fontStyle: 'italic' }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 6, backgroundColor: '#eee', paddingHorizontal: 6, paddingVertical: 2 }}>
                            <User size={10} color="#000" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 9, textTransform: 'uppercase' }}>
                                {expanded ? applicants.length : '...'} APP
                            </Text>
                            {expanded ? <ChevronUp size={12} color="#000" /> : <ChevronDown size={12} color="#000" />}
                        </View>
                    </View>
                </TouchableOpacity>

                {expanded && (
                    <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 2, borderTopColor: '#000' }}>
                        <TouchableOpacity
                            onPress={() => router.push(`/drop/${drop.id}` as any)}
                            style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                paddingVertical: 12, borderRadius: 0,
                                backgroundColor: '#000', borderWidth: 2, borderColor: '#000',
                                marginBottom: 16,
                            }}
                        >
                            <Eye size={16} color="#fff" />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', fontStyle: 'italic' }}>OPEN_COMMAND_CENTER</Text>
                        </TouchableOpacity>

                        {isExpired && (
                            <View style={{
                                backgroundColor: '#FF5733', borderRadius: 0, padding: 12,
                                borderWidth: 2, borderColor: '#000', marginBottom: 12,
                            }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11, textAlign: 'center', textTransform: 'uppercase' }}>
                                    SYSTEM_ALERT: DROP_EXPIRED_ON_GRID
                                </Text>
                            </View>
                        )}

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f5f5f5', padding: 8 }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
                                APPLICANT_POOL
                            </Text>
                            <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: 4,
                                paddingHorizontal: 10, paddingVertical: 4, borderRadius: 0,
                                backgroundColor: '#000',
                            }}>
                                <User size={12} color="#fff" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 12 }}>
                                    {fetchingApps ? '...' : applicants.length}
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
            </View>
        </View>
    );
}

// ─── Main Component ─────────────────
type TabId = 'live' | 'expired' | 'active' | 'completed' | 'cancelled' | 'all';

const TABS: { id: TabId; label: string; statuses: Drop['status'][] }[] = [
    { id: 'live', label: 'LIVE', statuses: ['open'] },
    { id: 'active', label: 'ACTIVE', statuses: ['active'] },
    { id: 'completed', label: 'DONE', statuses: ['completed'] },
    { id: 'cancelled', label: 'VOID', statuses: ['cancelled'] },
    { id: 'expired', label: 'GONE', statuses: ['open'] },
    { id: 'all', label: 'ALL', statuses: ['open', 'active', 'completed', 'cancelled'] },
];

export function HostDropManager({ searchQuery, typeFilter, dateRange, paidFilter, onStatsUpdate }: HostDropManagerProps) {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<TabId>('live');
    const { data: myDrops = [], isLoading: loading, refetch: fetchDrops } = useMyDrops(user?.id);

    useEffect(() => {
        if (!onStatsUpdate || !myDrops.length) return;
        const activeDrops = myDrops.filter((d: Drop) => d.status === 'active');
        onStatsUpdate({
            posted: myDrops.reduce((s: number, d: Drop) => s + (d.bounty || 0), 0),
            earned: myDrops.filter((d: Drop) => d.paid).reduce((s: number, d: Drop) => s + (d.bounty || 0), 0),
            escrow: activeDrops.reduce((s: number, d: Drop) => s + (d.bounty || 0), 0),
        });
    }, [myDrops, onStatsUpdate]);

    const q = searchQuery.trim().toLowerCase();
    const parentFiltered = myDrops.filter((d: Drop) => {
        if (typeFilter !== 'all' && d.type !== typeFilter) return false;
        if (!isInDateRange(d.created_at, dateRange)) return false;
        if (paidFilter === 'paid' && !d.paid) return false;
        if (paidFilter === 'unpaid' && d.paid) return false;
        if (q) {
            const searchable = [d.title, d.description, d.location_name, ...(d.tags || [])].filter(Boolean).join(' ').toLowerCase();
            if (!searchable.includes(q)) return false;
        }
        return true;
    });

    const currentTab = TABS.find(t => t.id === activeTab)!;
    const isDropExpired = (d: Drop) => d.status === 'open' && d.scheduled_at && new Date(new Date(d.scheduled_at).getTime() + 3600000) < new Date();

    const filtered = parentFiltered.filter((d: Drop) => {
        if (activeTab === 'expired') return isDropExpired(d);
        if (activeTab === 'live') return d.status === 'open' && !isDropExpired(d);
        return currentTab.statuses.includes(d.status);
    });

    const tabCounts: Record<TabId, number> = {
        live: parentFiltered.filter((d: Drop) => d.status === 'open' && !isDropExpired(d)).length,
        expired: parentFiltered.filter((d: Drop) => isDropExpired(d)).length,
        active: parentFiltered.filter((d: Drop) => d.status === 'active').length,
        completed: parentFiltered.filter((d: Drop) => d.status === 'completed').length,
        cancelled: parentFiltered.filter((d: Drop) => d.status === 'cancelled').length,
        all: parentFiltered.length,
    };

    return (
        <View>
            {/* Status tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }} contentContainerStyle={{ gap: 10, paddingRight: 20 }}>
                {TABS.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                        <TouchableOpacity
                            key={tab.id}
                            onPress={() => {
                                Haptics.selectionAsync();
                                setActiveTab(tab.id);
                            }}
                            style={{
                                flexDirection: 'row', alignItems: 'center', gap: 6,
                                paddingHorizontal: 16, paddingVertical: 10, borderRadius: 0,
                                backgroundColor: isActive ? '#000' : '#fff',
                                borderWidth: 3,
                                borderColor: '#000',
                            }}
                        >
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold', fontSize: 11,
                                color: isActive ? '#fff' : '#000',
                                textTransform: 'uppercase', letterSpacing: 1,
                            }}>{tab.label}</Text>
                            <View style={{
                                minWidth: 20, height: 20, borderRadius: 0,
                                backgroundColor: isActive ? '#FF5733' : '#eee',
                                alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
                                borderWidth: 1.5, borderColor: '#000'
                            }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 9, color: '#000' }}>
                                    {tabCounts[tab.id]}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {loading ? (
                <View style={{ paddingVertical: 60, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#FF5733" />
                </View>
            ) : filtered.length === 0 ? (
                <View style={{
                    paddingVertical: 48, alignItems: 'center',
                    backgroundColor: '#fff', borderRadius: 0,
                    borderBottomWidth: 1, borderColor: '#eee'
                }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 12, textTransform: 'uppercase' }}>
                        {q ? 'NO_MATCHING_DATA' : `NO_${currentTab.label}_DROPS`}
                    </Text>
                </View>
            ) : (
                filtered.map(drop => (
                    <DropManageCard key={drop.id} drop={drop} />
                ))
            )}
        </View>
    );
}
