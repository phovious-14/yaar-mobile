import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { AlertCircle, CheckCircle, ChevronDown, ChevronUp, Clock, CreditCard, Eye, User, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useDropApplications } from '../../hooks/use-applications';
import { useMyDrops } from '../../hooks/use-drops';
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
    Work: { accent: '#C1FF72', bg: 'rgba(193,255,114,0.08)', border: 'rgba(193,255,114,0.2)', label: 'WORK' },
    Instant: { accent: '#FBBF24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', label: 'INSTANT' },
    Hire: { accent: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)', label: 'JOB' },
    Dating: { accent: '#FB7185', bg: 'rgba(251,113,133,0.08)', border: 'rgba(251,113,133,0.2)', label: 'DATE' },
};

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: any }> = {
    open: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', icon: Clock },
    active: { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', icon: AlertCircle },
    completed: { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', icon: CheckCircle },
    cancelled: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: X },
};

// ─── Dummy applicants ─────────────────
// Dummy applicants removed

// ─── Date Helpers ─────────────────
function isInDateRange(dateStr: string | undefined, range: string): boolean {
    if (!dateStr || range === 'all') return true;
    const d = new Date(dateStr);
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (range === 'today') return d >= startOfDay;
    if (range === 'week') { const w = new Date(startOfDay); w.setDate(w.getDate() - 7); return d >= w; }
    if (range === 'month') { const m = new Date(startOfDay); m.setMonth(m.getMonth() - 1); return d >= m; }
    return true;
}

// ─── Single Drop Management Card ─────────────────
function DropManageCard({ drop }: { drop: Drop }) {
    const [expanded, setExpanded] = useState(false);
    const { data: applicants = [], isLoading: fetchingApps } = useDropApplications(drop.id);

    const router = useRouter();
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const isExpired = drop.status === 'open' && drop.scheduled_at && new Date(new Date(drop.scheduled_at).getTime() + 3600000) < new Date();
    const statusCfg = isExpired
        ? { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: AlertCircle }
        : (STATUS_CONFIG[drop.status] || STATUS_CONFIG['open']);
    const StatusIcon = statusCfg.icon;
    const createdAt = drop.created_at ? new Date(drop.created_at) : null;

    return (
        <View style={{
            backgroundColor: '#0D0D0D', borderRadius: 16,
            borderWidth: 1, borderColor: drop.status === 'open' ? colors.border : 'rgba(255,255,255,0.06)',
            marginBottom: 12, overflow: 'hidden',
        }}>
            <View style={{ height: 2, backgroundColor: colors.accent, opacity: drop.status === 'open' ? 0.6 : 0.15 }} />
            <View style={{ padding: 14 }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setExpanded(!expanded)}
                    style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}
                >
                    <View style={{ flex: 1, marginRight: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                            <View style={{
                                paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4,
                                backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                            }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 8, letterSpacing: 1 }}>{colors.label}</Text>
                            </View>
                            <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: 3,
                                paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, backgroundColor: statusCfg.bg,
                            }}>
                                <StatusIcon size={8} color={statusCfg.color} />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: statusCfg.color, fontSize: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                                    {isExpired ? 'EXPIRED' : drop.status}
                                </Text>
                            </View>
                            {(drop.status === 'completed' || drop.status === 'active') && (
                                <View style={{
                                    flexDirection: 'row', alignItems: 'center', gap: 3,
                                    paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4,
                                    backgroundColor: drop.paid ? 'rgba(34,197,94,0.1)' : 'rgba(251,191,36,0.1)',
                                }}>
                                    <CreditCard size={8} color={drop.paid ? '#22c55e' : '#FBBF24'} />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: drop.paid ? '#22c55e' : '#FBBF24', fontSize: 8, letterSpacing: 0.5 }}>
                                        {drop.paid ? 'PAID' : 'UNPAID'}
                                    </Text>
                                </View>
                            )}
                        </View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 15 }} numberOfLines={1}>{drop.title}</Text>
                        {createdAt && (
                            <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.2)', fontSize: 10, marginTop: 2 }}>
                                {createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </Text>
                        )}
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 22 }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.4)', fontSize: 10 }}>
                            Seeker: ₹{(drop.bounty * 0.8).toLocaleString('en-IN')}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 }}>
                            <User size={10} color="rgba(255,255,255,0.3)" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.3)', fontSize: 10 }}>
                                {expanded ? applicants.length : '...'} applied
                            </Text>
                            {expanded ? <ChevronUp size={12} color="#666" /> : <ChevronDown size={12} color="#666" />}
                        </View>
                    </View>
                </TouchableOpacity>

                {expanded && (
                    <View style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.04)' }}>
                        {/* View button */}
                        <TouchableOpacity
                            onPress={() => router.push(`/drop/${drop.id}` as any)}
                            style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                                paddingVertical: 10, borderRadius: 10,
                                backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                                marginBottom: 12,
                            }}
                        >
                            <Eye size={12} color="#888" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, letterSpacing: 0.5 }}>VIEW & MANAGE</Text>
                        </TouchableOpacity>

                        {/* Expired notice */}
                        {isExpired && (
                            <View style={{
                                backgroundColor: 'rgba(239,68,68,0.06)', borderRadius: 10, padding: 10,
                                borderWidth: 1, borderColor: 'rgba(239,68,68,0.1)', marginBottom: 8,
                            }}>
                                <Text style={{ fontFamily: 'Outfit-Medium', color: '#ef4444', fontSize: 11, textAlign: 'center' }}>
                                    This drop has expired
                                </Text>
                            </View>
                        )}

                        {/* Total applicants */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>
                                Total Applicants
                            </Text>
                            <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: 4,
                                paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                                backgroundColor: 'rgba(255,255,255,0.05)',
                            }}>
                                <User size={10} color="rgba(255,255,255,0.4)" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>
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
    { id: 'live', label: 'Live', statuses: ['open'] },
    { id: 'active', label: 'Active', statuses: ['active'] },
    { id: 'completed', label: 'Completed', statuses: ['completed'] },
    { id: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
    { id: 'expired', label: 'Expired', statuses: ['open'] },
    { id: 'all', label: 'All', statuses: ['open', 'active', 'completed', 'cancelled'] },
];

export function HostDropManager({ searchQuery, typeFilter, dateRange, paidFilter, onStatsUpdate }: HostDropManagerProps) {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<TabId>('live');
    const { data: myDrops = [], isLoading: loading, refetch: fetchDrops } = useMyDrops(user?.id);

    // Compute stats and report to parent
    useEffect(() => {
        if (!onStatsUpdate || !myDrops.length) return;
        const activeDrops = myDrops.filter((d: Drop) => d.status === 'active');
        onStatsUpdate({
            posted: myDrops.reduce((s: number, d: Drop) => s + (d.bounty || 0), 0),
            earned: myDrops.filter((d: Drop) => d.paid).reduce((s: number, d: Drop) => s + (d.bounty || 0), 0),
            escrow: activeDrops.reduce((s: number, d: Drop) => s + (d.bounty || 0), 0),
        });
    }, [myDrops, onStatsUpdate]);

    // Apply parent filters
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

    // Helper: check if a drop is expired (open + scheduled_at in the past)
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
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }} contentContainerStyle={{ gap: 6 }}>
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
                                flexDirection: 'row', alignItems: 'center', gap: 4,
                                paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
                                backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                                borderWidth: 1,
                                borderColor: isActive ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
                            }}
                        >
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold', fontSize: 10,
                                color: isActive ? '#fff' : '#666',
                                textTransform: 'uppercase', letterSpacing: 0.5,
                            }}>{tab.label}</Text>
                            <View style={{
                                minWidth: 14, height: 14, borderRadius: 7,
                                backgroundColor: isActive ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
                                alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
                            }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 8, color: isActive ? '#fff' : '#555' }}>
                                    {tabCounts[tab.id]}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {loading ? (
                <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#FF5733" />
                </View>
            ) : filtered.length === 0 ? (
                <View style={{
                    paddingVertical: 32, alignItems: 'center',
                    backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 14,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
                }}>
                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#444', fontSize: 13 }}>
                        {q ? 'No matching drops' : `No ${currentTab.label.toLowerCase()} drops`}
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
