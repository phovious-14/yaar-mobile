import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CheckCircle, Clock, CreditCard, Edit3, MapPin, Share2, Star, User, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Platform, Linking as RNLinking, ScrollView, Share, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreateDrop } from '../../components/features/CreateDrop';
import { ReportModal } from '../../components/features/ReportModal';
import { useAuth } from '../../components/providers/AuthProvider';
import { useToast } from '../../components/providers/ToastProvider';
import { ConfirmationModal, ModalType } from '../../components/ui/ConfirmationModal';
import { RatingModal } from '../../components/ui/RatingModal';
import { SkeletonDropDetail } from '../../components/ui/SkeletonDropDetail';
import { useAcceptApplicant, useApplyToDrop, useCheckIfApplied, useDropApplications } from '../../hooks/use-applications';
import { useConfirmExchangeStats, useDrop, useUpdateDropPaid, useUpdateDropStatus } from '../../hooks/use-drops';
import { useIncrementReputation, useProfile } from '../../hooks/use-profile';
import { useDropRatings, useHasRated, useSubmitRating } from '../../hooks/use-ratings';
import { formatScheduled } from '../../lib/date-utils';
import Theme from '../../constants/Theme';
import { Application } from '../../types';
import { supabase } from '../../lib/supabase';

const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#000', bg: '#fff', border: '#000', label: 'WORK' },
    Instant: { accent: '#FF5733', bg: '#fff', border: '#000', label: 'URGENT' },
    Hire: { accent: '#000', bg: '#000', border: '#000', label: 'JOB' },
};

const BOUNTY_LABELS: Record<string, string> = {
    Hire: 'Salary',
    Work: 'Bounty',
    Instant: 'Bounty',
};

// ─── Host Controls Component ───
function HostControls({ drop, onRefresh, showModal, closeModal, setModalLoading, onShowRating, alreadyRated, incrementReputationMutation }: {
    drop: any;
    onRefresh: () => void;
    showModal: any;
    closeModal: any;
    setModalLoading: (loading: boolean) => void;
    onShowRating?: (rateeId: string, rateeName: string) => void;
    alreadyRated?: boolean;
    incrementReputationMutation: any;
}) {
    const { data: applicants = [], isLoading: fetchingApps } = useDropApplications(drop.id);
    const statusMutation = useUpdateDropStatus();
    const payMutation = useUpdateDropPaid();
    const statsMutation = useConfirmExchangeStats();
    const acceptMutation = useAcceptApplicant();
    const router = useRouter();

    const acceptedApplicant = applicants.find((a: Application) => a.status === 'accepted');
    const acceptedSeeker = acceptedApplicant?.seeker;

    const handleStatusChange = async (newStatus: string) => {
        try {
            await statusMutation.mutateAsync({ id: drop.id, status: newStatus as any });
            showModal({
                title: 'SUCCESS',
                message: `DROP_STATUS_SET_TO_${newStatus.toUpperCase()}`,
                type: 'success',
                confirmLabel: 'OK',
                onConfirm: () => {
                    closeModal();
                    onRefresh();
                }
            });
        } catch (e: any) {
            showModal({ title: 'ERROR', message: e.message || 'FAILED_TO_UPDATE', type: 'error', confirmLabel: 'OK', onConfirm: closeModal });
        }
    };

    return (
        <View style={{ backgroundColor: '#fff', borderRadius: 0, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#000', paddingVertical: 24 }}>
            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12 }}>// HOST_CONTROL_TERMINAL</Text>

            {/* Status Actions */}
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                {drop.status === 'open' && (
                    <TouchableOpacity
                        onPress={() => {
                            showModal({
                                title: 'TERMINATE_DROP',
                                message: `CONFIRM_CANCELLATION_OF_MISSION`,
                                type: 'question',
                                confirmLabel: 'TERMINATE',
                                onConfirm: () => handleStatusChange('cancelled')
                            });
                        }}
                        disabled={statusMutation.isPending}
                        style={{
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                            paddingVertical: 12, borderRadius: 0,
                            backgroundColor: '#fff', borderWidth: 1, borderColor: '#000',
                        }}
                    >
                        {statusMutation.isPending && statusMutation.variables?.status === 'cancelled' ? (
                            <ActivityIndicator size="small" color="#000" />
                        ) : (
                            <>
                                <X size={14} color="#000" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11 }}>CANCEL</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {drop.status === 'active' && (
                    <TouchableOpacity
                        onPress={() => {
                            showModal({
                                title: 'COMPLETE_MISSION',
                                message: `MARK_AS_SUCCESSFULLY_COMPLETED?`,
                                type: 'question',
                                confirmLabel: 'COMPLETE',
                                onConfirm: async () => {
                                    try {
                                        await handleStatusChange('completed');
                                        incrementReputationMutation.mutate({ userId: drop.host_id, amount: 1 });
                                        if (drop.worker_id) {
                                            incrementReputationMutation.mutate({ userId: drop.worker_id, amount: 1 });
                                        }
                                    } catch (e) { console.error(e); }
                                }
                            });
                        }}
                        disabled={statusMutation.isPending}
                        style={{
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                            paddingVertical: 12, borderRadius: 0,
                            backgroundColor: '#FF5733', borderWidth: 1, borderColor: '#000',
                        }}
                    >
                        {statusMutation.isPending && statusMutation.variables?.status === 'completed' ? (
                            <ActivityIndicator size="small" color="#000" />
                        ) : (
                            <>
                                <CheckCircle size={14} color="#000" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11 }}>FINISH</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {drop.status === 'completed' && !drop.paid && (() => {
                    const seekerName = acceptedSeeker?.name || 'Seeker';

                    const handlePay = async () => {
                        if (!acceptedApplicant) return;
                        setModalLoading(true);
                        try {
                            await payMutation.mutateAsync({ id: drop.id, paid: true });
                            await statsMutation.mutateAsync({
                                hostId: drop.host_id,
                                workerId: acceptedApplicant.seeker_id,
                                bounty: drop.bounty || 0
                            });
                            closeModal();
                            if (onShowRating && acceptedSeeker) {
                                onShowRating(acceptedApplicant.seeker_id, acceptedSeeker.name || 'Seeker');
                            }
                        } catch (e: any) {
                            setModalLoading(false);
                            showModal({ title: 'ERROR', message: e.message, type: 'error', confirmLabel: 'OK', onConfirm: closeModal });
                        }
                    };

                    return (
                        <TouchableOpacity
                            onPress={() => {
                                showModal({
                                    title: 'CONFIRM_PAYMENT',
                                    message: `RELEASE_BOUNTY_OF_₹${drop.bounty?.toLocaleString('en-IN')}_TO_${seekerName.toUpperCase()}?`,
                                    type: 'question',
                                    confirmLabel: 'RELEASE',
                                    onConfirm: handlePay
                                });
                            }}
                            disabled={payMutation.isPending || statsMutation.isPending}
                            style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                                paddingVertical: 12, borderRadius: 0,
                                backgroundColor: '#fff', borderWidth: 1, borderColor: '#FF5733',
                            }}
                        >
                            {payMutation.isPending || statsMutation.isPending ? (
                                <ActivityIndicator size="small" color="#000" />
                            ) : (
                                <>
                                    <CreditCard size={14} color="#000" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11 }}>PAY_BOUNTY</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    );
                })()}

                {drop.status === 'completed' && drop.paid && !alreadyRated && (
                    <TouchableOpacity
                        onPress={() => {
                            if (onShowRating && acceptedSeeker) {
                                onShowRating(acceptedApplicant!.seeker_id, acceptedSeeker.name || 'Seeker');
                            }
                        }}
                        style={{
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                            paddingVertical: 12, borderRadius: 0,
                            backgroundColor: '#fff', borderWidth: 1, borderColor: '#000',
                        }}
                    >
                        <Star size={14} color="#000" fill="#000" />
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11 }}>RATE_NODE</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Application List */}
            {drop.status === 'open' ? (
                <>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 14, marginBottom: 10, textTransform: 'uppercase' }}>
                        APPLICANTS ({applicants.length})
                    </Text>
                    {fetchingApps && <ActivityIndicator size="small" color="#000" />}
                    {!fetchingApps && applicants.length === 0 && (
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, fontStyle: 'italic', textTransform: 'uppercase' }}>
                            NO_APPLICANTS_IN_QUEUE
                        </Text>
                    )}

                    {applicants.map((a: Application) => {
                        const seeker: any = a.seeker || { name: 'Unknown', mobile: '', avatar_url: undefined };
                        const avatar = seeker.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${seeker.name}`;

                        const seekerSkills = seeker.available_for || [];
                        const dropTags = drop.tags || [];
                        const matchingTags = dropTags.filter((tag: string) => seekerSkills.includes(tag));
                        const isMatch = matchingTags.length > 0;

                        return (
                            <View key={a.id} style={{
                                flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
                                borderTopWidth: 1, borderTopColor: '#eee'
                            }}>
                                <TouchableOpacity onPress={() => router.push(`/profile/user-profile?id=${a.seeker_id}` as any)}>
                                    <Image
                                        source={{ uri: avatar }}
                                        style={{ width: 40, height: 40, borderRadius: 0, borderWidth: 1, borderColor: '#000', marginRight: 12 }}
                                        contentFit="cover"
                                        transition={300}
                                    />
                                </TouchableOpacity>
                                <View style={{ flex: 1 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>{seeker.name}</Text>
                                        {isMatch && (
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 9 }}>// MATCH_FOUND</Text>
                                        )}
                                    </View>
                                    {isMatch && (
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 8, textTransform: 'uppercase', marginTop: 2 }} numberOfLines={1}>
                                            STACK: {matchingTags.join(', ')}
                                        </Text>
                                    )}
                                </View>
                                <TouchableOpacity
                                    onPress={() => {
                                        showModal({
                                            title: 'ACCEPT_UID',
                                            message: `GRANT_MISSION_TO_${seeker.name.toUpperCase()}?`,
                                            type: 'question',
                                            confirmLabel: 'GRANT',
                                            onConfirm: () => acceptMutation.mutate({ dropId: drop.id, seekerId: a.seeker_id })
                                        });
                                    }}
                                    disabled={acceptMutation.isPending}
                                    style={{
                                        paddingHorizontal: 16, height: 36, borderRadius: 0,
                                        backgroundColor: '#000', alignItems: 'center', justifyContent: 'center',
                                        borderWidth: 1, borderColor: '#000'
                                    }}
                                >
                                    {acceptMutation.isPending ? <ActivityIndicator size="small" color="#fff" /> : (
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 10 }}>ACCEPT</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        );
                    })}
                </>
            ) : (
                acceptedSeeker && (
                    <View style={{ marginTop: 10 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 14, marginBottom: 10, textTransform: 'uppercase' }}>
                            ASSIGNED_TO
                        </Text>
                        <View style={{
                            flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 0,
                            backgroundColor: '#fff', borderWidth: 1, borderColor: '#000'
                        }}>
                            <TouchableOpacity onPress={() => router.push(`/profile/user-profile?id=${acceptedSeeker.id}` as any)}>
                                <Image
                                    source={{ uri: acceptedSeeker.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${acceptedSeeker.name}` }}
                                    style={{ width: 40, height: 40, borderRadius: 0, borderWidth: 1, borderColor: '#000', marginRight: 12 }}
                                    contentFit="cover"
                                    transition={300}
                                />
                            </TouchableOpacity>
                            <View style={{ flex: 1 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>{acceptedSeeker.name}</Text>
                            </View>
                        </View>
                    </View>
                )
            )}
        </View>
    );
}

export default function DropDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { user, signInWithGoogle } = useAuth();
    const { data: profile } = useProfile(user?.id);
    const { data: drop, isLoading: loading, refetch } = useDrop(id!);
    const { data: hasApplied = false } = useCheckIfApplied(id!);
    const applyMutation = useApplyToDrop();
    const { showToast } = useToast();
    const { data: alreadyRated = false } = useHasRated(id!);
    const { data: ratings = [] } = useDropRatings(id!);
    const ratingMutation = useSubmitRating();

    const isHost = drop && user ? drop.host_id === user.id : false;
    const isSeeker = drop && user ? drop.worker_id === user.id : false;

    const [ratingTarget, setRatingTarget] = useState<{ rateeId: string; name: string } | null>(null);
    const [modalConfig, setModalConfig] = useState<{
        visible: boolean;
        title: string;
        message: string;
        confirmLabel?: string;
        type: ModalType;
        onConfirm?: () => void;
        loading?: boolean;
    }>({
        visible: false, title: '', message: '', type: 'info', loading: false,
    });

    const showModal = (config: Omit<typeof modalConfig, 'visible'>) => setModalConfig({ ...config, visible: true, loading: false });
    const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false, loading: false }));
    const setModalLoading = (loading: boolean) => setModalConfig(prev => ({ ...prev, loading }));

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isReportModalVisible, setIsReportModalVisible] = useState(false);
    const incrementReputationMutation = useIncrementReputation();

    const executeApply = async () => {
        if (!drop) return;
        try {
            await applyMutation.mutateAsync({ dropId: drop.id });
            showModal({ title: 'SUCCESS', message: 'APPLICATION_TRANSMITTED_PENDING_REVIEW', type: 'success', confirmLabel: 'OK', onConfirm: () => { closeModal(); router.back(); } });
        } catch (e: any) {
            if (e.message === 'RATE_LIMIT_SILENT') return;
            showModal({ title: 'ERROR', message: e.message || 'FAILED_TO_APPLY', type: 'error', confirmLabel: 'OK', onConfirm: closeModal });
        }
    };

    const handleApply = async () => {
        if (!drop) return;
        if (!user) {
            showModal({ title: 'AUTH_REQUIRED', message: 'SIGN_IN_TO_APPLY_FOR_MISSIONS', type: 'info', confirmLabel: 'SIGN_IN', onConfirm: () => { closeModal(); setTimeout(() => signInWithGoogle(), 300); } });
            return;
        }
        if (!profile?.name || !profile?.mobile) {
            showModal({ title: 'PROFILE_INCOMPLETE', message: 'REQUIRED: NAME_AND_MOBILE_UID', type: 'info', confirmLabel: 'COMPLETE', onConfirm: () => { closeModal(); router.push('/profile/edit'); } });
            return;
        }
        showModal({ title: 'CONFIRM_APPLICATION', message: `CONFIRM_APPLICATION_FOR_${drop.title.toUpperCase()}?`, type: 'question', confirmLabel: 'APPLY', onConfirm: executeApply });
    };

    const handleOpenMap = () => {
        if (!drop || drop.location_lat == null || drop.location_lng == null) return;
        const url = `https://www.google.com/maps/dir/?api=1&destination=${drop.location_lat},${drop.location_lng}`;
        RNLinking.openURL(url).catch(() => {});
    };

    const handleShare = async () => {
        if (!drop) return;
        try {
            const webUrl = `https://yaar.buzz/drop/${drop.id}`;
            const shareTitle = `⚡ ₹${drop.bounty?.toLocaleString('en-IN')} ${drop.type}: ${drop.title}`;
            await Share.share({ message: `${shareTitle}\n\nView Drop: ${webUrl}`, url: webUrl, title: shareTitle });
        } catch {}
    };

    if (loading) return <SkeletonDropDetail />;

    if (!drop) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="dark" />
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 16, textTransform: 'uppercase' }}>NODE_NOT_FOUND</Text>
            </View>
        );
    }

    const typeColor = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const hostName = drop.host?.name || 'Anonymous';
    const hostAvatar = drop.host?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${hostName}`;

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <View style={{ height: 4, backgroundColor: '#000' }} />

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
                    {/* Header */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <ArrowLeft size={20} color="#000" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>BACK</Text>
                        </TouchableOpacity>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            {isHost && drop.status === 'open' && (
                                <TouchableOpacity onPress={() => setIsEditModalOpen(true)} style={{ padding: 8, borderWidth: 1, borderColor: '#000' }}>
                                    <Edit3 size={18} color="#000" />
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity onPress={handleShare} style={{ padding: 8, borderWidth: 1, borderColor: '#000' }}>
                                <Share2 size={18} color="#000" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Image */}
                    {drop.image_url && (
                        <View style={{ borderBottomWidth: 1, borderTopWidth: 1, borderColor: '#000', height: 250, backgroundColor: '#000' }}>
                            <Image source={{ uri: drop.image_url }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={500} />
                        </View>
                    )}

                    {/* Content Section */}
                    <View style={{ padding: 24 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <View style={{ backgroundColor: '#000', paddingHorizontal: 10, paddingVertical: 4 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 10 }}>{drop.type.toUpperCase()}</Text>
                            </View>
                            <View style={{ backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: '#000' }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10 }}>{drop.status.toUpperCase()}</Text>
                            </View>
                        </View>

                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 32, lineHeight: 36, textTransform: 'uppercase', fontStyle: 'italic', marginBottom: 16 }}>
                            {drop.title}
                        </Text>

                        {/* Stats Row */}
                        <View style={{ flexDirection: 'row', gap: 20, marginBottom: 30 }}>
                            {drop.location_name && (
                                <TouchableOpacity onPress={handleOpenMap} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <MapPin size={14} color="#FF5733" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase' }}>{drop.location_name}</Text>
                                </TouchableOpacity>
                            )}
                            {drop.scheduled_at && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <Clock size={14} color="#888" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 12 }}>{formatScheduled(drop.scheduled_at).toUpperCase()}</Text>
                                </View>
                            )}
                        </View>

                        {/* Bounty: Flattened (No box-in-box) */}
                        <View style={{ marginBottom: 40 }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>
                                {BOUNTY_LABELS[drop.type]?.toUpperCase() || 'BOUNTY'}
                            </Text>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 56, marginBottom: 10 }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
                        </View>

                        {/* Description */}
                        <Text style={sectionTitleStyle}>MISSION_BRIEF</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#444', fontSize: 15, lineHeight: 24, textTransform: 'uppercase', marginBottom: 30 }}>
                            {drop.description || 'NO_DESCRIPTION_PROVIDED'}
                        </Text>

                        {/* Tags */}
                        {drop.tags && drop.tags.length > 0 && (
                            <View style={{ marginBottom: 30 }}>
                                <Text style={sectionTitleStyle}>TECH_STACK</Text>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                                    {drop.tags.map(tag => (
                                        <View key={tag} style={{ backgroundColor: '#000', paddingHorizontal: 12, paddingVertical: 6 }}>
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 10, textTransform: 'uppercase' }}>{tag}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        {/* Host Bio: Flattened */}
                        <View style={{ paddingVertical: 20, borderTopWidth: 1, borderColor: '#000', flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                            <Image source={{ uri: hostAvatar }} style={{ width: 48, height: 48, borderRadius: 0, borderWidth: 1, borderColor: '#000' }} />
                            <View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase' }}>// HOSTED_BY_NODE</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 18, textTransform: 'uppercase' }}>{hostName}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Host Controls Section */}
                    {isHost && (
                        <View style={{ paddingHorizontal: 24, marginBottom: 40 }}>
                            <HostControls drop={drop} onRefresh={refetch} showModal={showModal} closeModal={closeModal} setModalLoading={setModalLoading} onShowRating={(rateeId, name) => setRatingTarget({ rateeId, name })} alreadyRated={alreadyRated} incrementReputationMutation={incrementReputationMutation} />
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>

            {/* Bottom Button */}
            {!isHost && drop.status === 'open' && (
                <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, borderTopWidth: 2, borderTopColor: '#000', backgroundColor: '#fff' }}>
                    <TouchableOpacity
                        onPress={handleApply}
                        disabled={hasApplied || applyMutation.isPending}
                        style={{
                            height: 60, backgroundColor: hasApplied ? '#eee' : '#FF5733', alignItems: 'center', justifyContent: 'center',
                            borderWidth: 1, borderColor: '#000'
                        }}
                    >
                        {applyMutation.isPending ? <ActivityIndicator color="#000" /> : (
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 18, textTransform: 'uppercase' }}>
                                {hasApplied ? 'ALREADY_APPLIED' : 'TRANSMIT_APPLICATION'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            )}

            <RatingModal visible={!!ratingTarget} onClose={() => setRatingTarget(null)} onSubmit={async (rating, comment) => {
                if (!ratingTarget || !id) return;
                try {
                    await ratingMutation.mutateAsync({ dropId: id, rateeId: ratingTarget.rateeId, rating, comment });
                    setRatingTarget(null);
                    showToast({ message: 'RATING_SUBMITTED_SYNC_COMPLETE', type: 'success' });
                } catch (e: any) {
                    showToast({ message: 'FAILED_TO_SUBMIT_RATING', type: 'error' });
                }
            }} targetName={ratingTarget?.name || 'USER'} />

            <ReportModal isVisible={isReportModalVisible} onClose={() => setIsReportModalVisible(false)} reportedId={drop.id} type="drop" />
            <ConfirmationModal isVisible={modalConfig.visible} onClose={closeModal} onConfirm={modalConfig.onConfirm} title={modalConfig.title} message={modalConfig.message} confirmLabel={modalConfig.confirmLabel} type={modalConfig.type} loading={modalConfig.loading} />
            <Modal visible={isEditModalOpen} animationType="slide" presentationStyle="pageSheet">
                <View style={{ flex: 1, backgroundColor: '#fff', padding: 20 }}>
                    <TouchableOpacity onPress={() => setIsEditModalOpen(false)} style={{ alignSelf: 'flex-end', padding: 10 }}>
                        <X size={24} color="#000" />
                    </TouchableOpacity>
                    <CreateDrop onClose={() => setIsEditModalOpen(false)} initialDrop={drop} />
                </View>
            </Modal>
        </View>
    );
}

const sectionTitleStyle = { fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase' as const, letterSpacing: 2, marginBottom: 12 };
