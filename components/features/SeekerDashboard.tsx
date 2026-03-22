import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { CheckCircle, Clock, CreditCard, Eye, Phone, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useToast } from '../../components/providers/ToastProvider';
import { ConfirmationModal, ModalType } from '../../components/ui/ConfirmationModal';
import { useMyApplications, useWithdrawApplication } from '../../hooks/use-applications';
import { isInDateRange } from '../../lib/date-utils';
import { Application } from '../../types';
import { useAuth } from '../providers/AuthProvider';

export interface SeekerDashboardProps {
    searchQuery: string;
    typeFilter: string;
    dateRange: string;
    paidFilter: 'all' | 'paid' | 'unpaid';
    onStatsUpdate?: (stats: { applied: number; earned: number; pending: number }) => void;
}

// ─── Constants ─────────────────
const STATUS_TABS: { id: StatusTab; label: string }[] = [
    { id: 'all', label: 'ALL' },
    { id: 'pending', label: 'PENDING' },
    { id: 'accepted', label: 'ACTIVE' },
    { id: 'completed', label: 'DONE' },
    { id: 'rejected', label: 'VOID' },
];

type StatusTab = 'all' | 'pending' | 'accepted' | 'completed' | 'rejected';

// ─── Colors ─────────────────
const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#000', bg: '#fff', border: '#000', label: 'WORK' },
    Instant: { accent: '#FF5733', bg: '#fff', border: '#000', label: 'INSTANT' },
    Hire: { accent: '#000', bg: '#fff', border: '#000', label: 'JOB' },
};

const STATUS_STYLE: Record<Application['status'], { color: string; bg: string; icon: any; label: string }> = {
    pending: { color: '#000', bg: '#fff', icon: Clock, label: 'PENDING' },
    accepted: { color: '#000', bg: '#FF5733', icon: CheckCircle, label: 'ACCEPTED' },
    rejected: { color: '#FF5733', bg: '#fff', icon: X, label: 'REJECTED' },
};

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
            backgroundColor: '#fff', borderRadius: 0,
            borderWidth: 2, borderColor: '#000',
            marginBottom: 16, overflow: 'hidden'
        }}>
... (rest of block)
            <View style={{ height: 4, backgroundColor: status === 'accepted' ? '#FF5733' : colors.accent }} />
            <View style={{ padding: 16 }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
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
                                paddingHorizontal: 6, paddingVertical: 2, borderRadius: 0, backgroundColor: stCfg.bg,
                                borderWidth: 1, borderColor: '#000'
                            }}>
                                <StIcon size={8} color="#000" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                                    {stCfg.label}
                                </Text>
                            </View>
                        </View>
                        {status === 'accepted' && (
                            <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: 3,
                                paddingHorizontal: 6, paddingVertical: 2, borderRadius: 0,
                                backgroundColor: drop.paid ? '#FF5733' : '#fff',
                                borderWidth: 1, borderColor: '#000', marginBottom: 4
                            }}>
                                <CreditCard size={8} color="#000" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 8, letterSpacing: 0.5 }}>
                                    {drop.paid ? 'PAID' : 'COLLECTING'}
                                </Text>
                            </View>
                        )}
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16, textTransform: 'uppercase' }} numberOfLines={1}>{drop.title}</Text>
                        {createdAt && (
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, marginTop: 4, textTransform: 'uppercase' }}>
                                APPLIED: {createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </Text>
                        )}
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24, fontStyle: 'italic' }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, marginTop: 4, textTransform: 'uppercase' }}>
                            ZERO_FEE_TRANSAC ★
                        </Text>
                    </View>
                </View>

                {/* Host Info */}
                <View style={{
                    flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12,
                    backgroundColor: '#f5f5f5', borderRadius: 0, marginBottom: 16,
                    borderWidth: 1, borderColor: '#000'
                }}>
                    <Image
                        source={{ uri: drop.host?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/png?seed=Host' }}
                        style={{ width: 32, height: 32, borderRadius: 0, marginRight: 10, borderWidth: 1, borderColor: '#000' }}
                    />
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase' }}>
                            {drop.host?.name || 'ANON_USER'}
                        </Text>
                    </View>
                    {drop.location_name && (
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase' }} numberOfLines={1}>
                             GRID: {drop.location_name}
                        </Text>
                    )}
                </View>

                {/* Accepted message */}
                {status === 'accepted' && (
                    <View style={{
                        backgroundColor: '#FF5733', borderRadius: 0, padding: 12, marginBottom: 16,
                        borderWidth: 2, borderColor: '#000',
                    }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11, marginBottom: 4, textTransform: 'uppercase' }}>
                            System: MISSION_ACCEPTED_JOIN_COMMS
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Phone size={12} color="#000" />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 12, fontStyle: 'italic' }}>
                                {hostPhone}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Actions */}
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    {status === 'accepted' && hostPhone !== 'No Phone' && (
                        <TouchableOpacity
                            onPress={() => Linking.openURL(`tel:${hostPhone}`)}
                            style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                paddingVertical: 12, borderRadius: 0,
                                backgroundColor: '#FF5733', borderWidth: 2, borderColor: '#000'
                            }}
                        >
                            <Phone size={14} color="#000" />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' }}>COMM_LINK</Text>
                        </TouchableOpacity>
                    )}
                    {status === 'pending' && (
                        <TouchableOpacity
                            onPress={onWithdraw}
                            disabled={isWithdrawing}
                            style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                paddingVertical: 12, borderRadius: 0,
                                backgroundColor: '#fff', borderWidth: 2, borderColor: '#000',
                                opacity: isWithdrawing ? 0.7 : 1,
                            }}
                        >
                            {isWithdrawing ? (
                                <ActivityIndicator size="small" color="#000" />
                            ) : (
                                <>
                                    <X size={14} color="#000" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' }}>ABORT</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        onPress={() => router.push(`/drop/${drop.id}` as any)}
                        style={{
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                            paddingVertical: 12, borderRadius: 0,
                            backgroundColor: '#000', borderWidth: 2, borderColor: '#000'
                        }}
                    >
                        <Eye size={16} color="#fff" />
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' }}>INTEL</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

// ─── Main Component ─────────────────

export function SeekerDashboard({ searchQuery, typeFilter, dateRange, paidFilter, onStatsUpdate }: SeekerDashboardProps) {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState<StatusTab>('all');

    const { data: applications = [], isLoading: loading } = useMyApplications(user?.id);
    const withdrawMutation = useWithdrawApplication();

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

    const filtered = parentFiltered.filter((app: Application) => {
        if (activeTab === 'all') return true;
        if (activeTab === 'pending') return app.status === 'pending';
        if (activeTab === 'rejected') return app.status === 'rejected';
        if (activeTab === 'accepted') return app.status === 'accepted' && app.drop?.status !== 'completed';
        if (activeTab === 'completed') return app.status === 'accepted' && app.drop?.status === 'completed';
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
            <View style={{ marginBottom: 20 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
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
                                    flexDirection: 'row', alignItems: 'center', gap: 6,
                                    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 0,
                                    backgroundColor: isActive ? '#000' : '#fff',
                                    borderWidth: 2,
                                    borderColor: '#000',
                                }}
                            >
                                <Text style={{
                                    fontFamily: 'SpaceGrotesk-Bold', fontSize: 10,
                                    color: isActive ? '#fff' : '#000',
                                    textTransform: 'uppercase', letterSpacing: 1,
                                }}>{tab.label}</Text>
                                <View style={{
                                    minWidth: 18, height: 18, borderRadius: 0,
                                    backgroundColor: isActive ? '#FF5733' : '#eee',
                                    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
                                    borderWidth: 1, borderColor: '#000'
                                }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 9, color: '#000' }}>
                                        {tabCounts[tab.id]}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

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
                        {q ? 'NO_MATCHING_DATA' : `NO_${activeTab.toUpperCase()}_MISSIONS`}
                    </Text>
                </View>
            ) : (
                filtered.map((app: Application) => (
                    <ApplicationCard
                        key={app.id}
                        application={app}
                        isWithdrawing={withdrawMutation.isPending && withdrawMutation.variables === app.id}
                        onWithdraw={() => {
                            showModal({
                                title: 'ABORT_MISSION',
                                message: `CONFIRM ABORT FOR "${app.drop?.title.toUpperCase()}". THIS ACTION IS IRREVERSIBLE.`,
                                type: 'question',
                                confirmLabel: 'ABORT',
                                onConfirm: async () => {
                                    try {
                                        await withdrawMutation.mutateAsync(app.id);
                                        closeModal();
                                        showToast({ message: 'MISSION_ABORTED', type: 'success' });
                                    } catch (e: any) {
                                        closeModal();
                                        showToast({ message: 'ABORT_FAILED', type: 'error' });
                                    }
                                }
                            });
                        }}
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
