import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { CheckCircle, Clock, CreditCard, Eye, Phone, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { ConfirmationModal, ModalType } from '../../components/ui/ConfirmationModal';
import { useMyApplications, useWithdrawApplication } from '../../hooks/use-applications';
import { Application } from '../../types';

export interface SeekerDashboardProps {
    searchQuery: string;
    typeFilter: string;
    dateRange: string;
    paidFilter: 'all' | 'paid' | 'unpaid';
    onStatsUpdate?: (stats: { applied: number; earned: number; pending: number }) => void;
}

// ─── Constants ─────────────────
const STATUS_TABS: { id: StatusTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'accepted', label: 'Active' },
    { id: 'completed', label: 'Done' },
    { id: 'rejected', label: 'Rejected' },
];

type StatusTab = 'all' | 'pending' | 'accepted' | 'completed' | 'rejected';

// ─── Colors ─────────────────
const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#C1FF72', bg: 'rgba(193,255,114,0.08)', border: 'rgba(193,255,114,0.2)', label: 'WORK' },
    Instant: { accent: '#FBBF24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', label: 'INSTANT' },
    Hire: { accent: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)', label: 'JOB' },
    Dating: { accent: '#FB7185', bg: 'rgba(251,113,133,0.08)', border: 'rgba(251,113,133,0.2)', label: 'DATE' },
};

const STATUS_STYLE: Record<Application['status'], { color: string; bg: string; icon: any; label: string }> = {
    pending: { color: '#FBBF24', bg: 'rgba(251,191,36,0.1)', icon: Clock, label: 'Pending' },
    accepted: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', icon: CheckCircle, label: 'Accepted' },
    rejected: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: X, label: 'Rejected' },
};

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

// ─── Application Card ─────────────────
function ApplicationCard({ application, onWithdraw, isWithdrawing }: {
    application: Application;
    onWithdraw: () => void;
    isWithdrawing?: boolean;
}) {
    const drop = application.drop;
    const status = application.status;
    if (!drop) return null;
    const router = useRouter();
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const stCfg = STATUS_STYLE[status];
    const StIcon = stCfg.icon;
    const hostPhone = drop.host?.mobile || 'No Phone';
    const createdAt = drop.created_at ? new Date(drop.created_at) : null;

    return (
        <View style={{
            backgroundColor: '#0D0D0D', borderRadius: 16,
            borderWidth: 1, borderColor: status === 'accepted' ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.06)',
            marginBottom: 12, overflow: 'hidden',
        }}>
            <View style={{ height: 2, backgroundColor: colors.accent, opacity: status === 'accepted' ? 0.6 : 0.2 }} />
            <View style={{ padding: 14 }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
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
                                paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, backgroundColor: stCfg.bg,
                            }}>
                                <StIcon size={8} color={stCfg.color} />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: stCfg.color, fontSize: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                                    {stCfg.label}
                                </Text>
                            </View>
                        </View>
                        {status === 'accepted' && (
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
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 15 }} numberOfLines={1}>{drop.title}</Text>
                        {createdAt && (
                            <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.2)', fontSize: 10, marginTop: 2 }}>
                                Applied {createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </Text>
                        )}
                    </View>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 22 }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
                </View>

                {/* Host Info */}
                <View style={{
                    flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10,
                    backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 10, marginBottom: 10,
                }}>
                    <Image
                        source={{ uri: drop.host?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/png?seed=Host' }}
                        style={{ width: 28, height: 28, borderRadius: 8, marginRight: 8 }}
                    />
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 12 }}>
                            {drop.host?.name || 'Anonymous Host'}
                        </Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.2)', fontSize: 9 }}>
                            ⚡ {drop.host?.aura || 0}
                        </Text>
                    </View>
                    {drop.location_name && (
                        <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.15)', fontSize: 9 }} numberOfLines={1}>
                            📍 {drop.location_name}
                        </Text>
                    )}
                </View>

                {/* Accepted message */}
                {status === 'accepted' && (
                    <View style={{
                        backgroundColor: 'rgba(34,197,94,0.06)', borderRadius: 10, padding: 10, marginBottom: 10,
                        borderWidth: 1, borderColor: 'rgba(34,197,94,0.12)',
                    }}>
                        <Text style={{ fontFamily: 'Outfit-Medium', color: '#22c55e', fontSize: 11, marginBottom: 4 }}>
                            ✅  You've been accepted!
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Phone size={10} color="rgba(34,197,94,0.5)" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(34,197,94,0.6)', fontSize: 10 }}>
                                {hostPhone}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Actions */}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    {status === 'accepted' && hostPhone !== 'No Phone' && (
                        <TouchableOpacity
                            onPress={() => Linking.openURL(`tel:${hostPhone}`)}
                            style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                                paddingVertical: 8, borderRadius: 10,
                                backgroundColor: 'rgba(34,197,94,0.08)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.15)',
                            }}
                        >
                            <Phone size={12} color="#22c55e" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#22c55e', fontSize: 10, letterSpacing: 0.5 }}>CALL</Text>
                        </TouchableOpacity>
                    )}
                    {status === 'pending' && (
                        <TouchableOpacity
                            onPress={onWithdraw}
                            disabled={isWithdrawing}
                            style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                                paddingVertical: 8, borderRadius: 10,
                                backgroundColor: 'rgba(239, 68, 68, 0.08)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.15)',
                                opacity: isWithdrawing ? 0.7 : 1,
                            }}
                        >
                            {isWithdrawing ? (
                                <ActivityIndicator size="small" color="#ef4444" />
                            ) : (
                                <>
                                    <X size={12} color="#ef4444" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ef4444', fontSize: 10, letterSpacing: 0.5 }}>WITHDRAW</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        onPress={() => router.push(`/drop/${drop.id}` as any)}
                        style={{
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                            paddingVertical: 8, borderRadius: 10,
                            backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                        }}
                    >
                        <Eye size={12} color="#888" />
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, letterSpacing: 0.5 }}>VIEW</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

// ─── Props ─────────────────
export interface SeekerDashboardProps {
    searchQuery: string;
    typeFilter: string;
    dateRange: string;
    paidFilter: 'all' | 'paid' | 'unpaid';
    onStatsUpdate?: (stats: { applied: number; earned: number; pending: number }) => void;
}

// ─── Main Component ─────────────────

export function SeekerDashboard({ searchQuery, typeFilter, dateRange, paidFilter, onStatsUpdate }: SeekerDashboardProps) {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<StatusTab>('all');

    const { data: applications = [], isLoading: loading } = useMyApplications();
    const withdrawMutation = useWithdrawApplication();

    // Modal state
    const [modalConfig, setModalConfig] = useState<{
        visible: boolean;
        title: string;
        message: string;
        confirmLabel?: string;
        type: ModalType;
        onConfirm?: () => void;
    }>({
        visible: false,
        title: '',
        message: '',
        type: 'info',
    });

    const showModal = (config: Omit<typeof modalConfig, 'visible'>) => setModalConfig({ ...config, visible: true });
    const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false }));

    // No manual fetchApps needed, handled by useQuery

    const handleWithdraw = (app: Application) => {
        showModal({
            title: 'Withdraw Application',
            message: `Are you sure you want to withdraw your application for "${app.drop?.title}"?`,
            type: 'question',
            confirmLabel: 'WITHDRAW',
            onConfirm: async () => {
                try {
                    await withdrawMutation.mutateAsync(app.id);
                    showModal({
                        title: 'Withdrawn',
                        message: 'Successfully withdrawn application.',
                        type: 'success',
                        confirmLabel: 'OK',
                        onConfirm: () => {
                            closeModal();
                        }
                    });
                } catch (e: any) {
                    showModal({
                        title: 'Error',
                        message: e.message || 'Failed to withdraw',
                        type: 'error',
                        confirmLabel: 'OK',
                        onConfirm: closeModal
                    });
                }
            }
        });
    };

    // No manual initial fetch needed

    // ... (rest of filtering and counts logic)
    // Compute stats and report to parent
    useEffect(() => {
        if (!onStatsUpdate || !applications.length) return;
        const acceptedOrCompleted = applications.filter((x: Application) => x.status === 'accepted');
        const pending = applications.filter((x: Application) => x.status === 'pending');
        onStatsUpdate({
            applied: applications.length,
            earned: acceptedOrCompleted.filter((x: Application) => x.drop?.paid).reduce((s: number, x: Application) => s + (x.drop?.bounty || 0), 0),
            pending: pending.reduce((s: number, x: Application) => s + (x.drop?.bounty || 0), 0),
        });
    }, [applications, onStatsUpdate]);

    // Apply parent filters
    const q = searchQuery.trim().toLowerCase();
    const parentFiltered = applications.filter(({ drop }: Application) => {
        if (!drop) return false;
        if (typeFilter !== 'all' && drop.type !== typeFilter) return false;
        if (!isInDateRange(drop.created_at, dateRange)) return false;
        if (paidFilter === 'paid' && !drop.paid) return false;
        if (paidFilter === 'unpaid' && drop.paid) return false;
        if (q) {
            const searchable = [drop.title, drop.description, drop.location_name, ...(Array.isArray(drop.tags) ? drop.tags : [])].filter(Boolean).join(' ').toLowerCase();
            if (!searchable.includes(q)) return false;
        }
        return true;
    });

    // Apply status tab
    const filtered = parentFiltered.filter((app: Application) => {
        if (activeTab === 'all') return true;
        if (activeTab === 'pending') return app.status === 'pending';
        if (activeTab === 'rejected') return app.status === 'rejected';

        // Split accepted into active vs completed
        if (activeTab === 'accepted') {
            return app.status === 'accepted' && app.drop?.status !== 'completed';
        }
        if (activeTab === 'completed') {
            return app.status === 'accepted' && app.drop?.status === 'completed';
        }
        return false;
    });

    const tabCounts: Record<StatusTab, number> = {
        all: parentFiltered.length,
        pending: parentFiltered.filter((x: Application) => x.status === 'pending').length,
        accepted: parentFiltered.filter((x: Application) => x.status === 'accepted' && x.drop?.status !== 'completed').length,
        completed: parentFiltered.filter((x: Application) => x.status === 'accepted' && x.drop?.status === 'completed').length,
        rejected: parentFiltered.filter((x: Application) => x.status === 'rejected').length,
    };

    return (
        <View>
            {/* Status tabs */}
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 14 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                    {STATUS_TABS.map(tab => {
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
            </View>

            {loading ? (
                <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#C1FF72" />
                </View>
            ) : filtered.length === 0 ? (
                <View style={{
                    paddingVertical: 32, alignItems: 'center',
                    backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 14,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
                }}>
                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#444', fontSize: 13 }}>
                        {q ? 'No matching applications' : 'No applications found'}
                    </Text>
                </View>
            ) : (
                filtered.map((app: Application) => (
                    <ApplicationCard
                        key={app.id}
                        application={app}
                        isWithdrawing={withdrawMutation.isPending && withdrawMutation.variables === app.id}
                        onWithdraw={() => handleWithdraw(app)}
                    />
                ))
            )}

            <ConfirmationModal
                {...modalConfig}
                isVisible={modalConfig.visible}
                onClose={closeModal}
            />
        </View>
    );
}
