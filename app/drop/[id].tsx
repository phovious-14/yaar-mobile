import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, CreditCard, Edit3, MapPin, Share2, Star, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Linking as RNLinking, ScrollView, Share, Text, TouchableOpacity, View, Animated, Easing } from 'react-native';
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
import { Application } from '../../types';

const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#000', bg: '#fff', border: '#000', label: 'MISSION' },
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
                message: `STATUS_UPDATED_TO_${newStatus.toUpperCase()}`,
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
        <View style={{ marginBottom: 24 }}>
            {/* Header / Mission Control Label */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF5733' }} />
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 16, letterSpacing: 0.5 }}>Mission Control</Text>
            </View>

            {/* Management Card */}
            <View style={{ 
                backgroundColor: '#fff', borderRadius: 24, padding: 20,
                shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 10, elevation: 2,
                marginBottom: 24
            }}>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12 }}>MISSION_STATUS</Text>
                
                {/* Status Badge + Description */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                    <View style={{ backgroundColor: '#F3F4F6', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 12, textTransform: 'uppercase' }}>{drop.status}</Text>
                    </View>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#6B7280', fontSize: 13, flex: 1 }}>
                        {drop.status === 'open' ? 'Mission is currently recruiting. Review applications below.' : 
                         drop.status === 'active' ? 'Mission is in progress. Coordinate with worker directly.' : 
                         'Mission concluded. Manage payment and feedback.'}
                    </Text>
                </View>

                {/* Status Actions */}
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    {drop.status === 'open' && (
                        <View style={{ flex: 1, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
                            <TouchableOpacity
                                onPress={() => {
                                    showModal({
                                        title: 'TERMINATE_MISSION',
                                        message: `THIS_ACTION_WILL_PERMANENTLY_CANCEL_THE_MISSION`,
                                        type: 'question',
                                        confirmLabel: 'TERMINATE',
                                        onConfirm: () => handleStatusChange('cancelled')
                                    });
                                }}
                                disabled={statusMutation.isPending}
                                style={{
                                    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                    paddingVertical: 14, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#F3F4F6'
                                }}
                            >
                                {statusMutation.isPending && statusMutation.variables?.status === 'cancelled' ? (
                                    <ActivityIndicator size="small" color="#ef4444" />
                                ) : (
                                    <>
                                        <X size={16} color="#ef4444" />
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#ef4444', fontSize: 13, letterSpacing: 0.5 }}>CANCEL</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    )}

                    {drop.status === 'active' && (
                        <View style={{ flex: 1, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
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
                                    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                    paddingVertical: 14, borderRadius: 16, backgroundColor: '#111'
                                }}
                            >
                                {statusMutation.isPending && statusMutation.variables?.status === 'completed' ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <>
                                        <CheckCircle size={16} color="#4ade80" />
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 13, letterSpacing: 0.5 }}>FINISH MISSION</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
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
                            <View style={{ flex: 1, borderRadius: 16, shadowColor: '#FF5733', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4 }}>
                                <TouchableOpacity
                                    onPress={() => {
                                        showModal({
                                            title: 'RELEASE_PAY',
                                            message: `VERIFY_DEBIT_OF_₹${drop.bounty?.toLocaleString('en-IN')}_TO_${seekerName.toUpperCase()}?`,
                                            type: 'question',
                                            confirmLabel: 'RELEASE',
                                            onConfirm: handlePay
                                        });
                                    }}
                                    disabled={payMutation.isPending || statsMutation.isPending}
                                    style={{
                                        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                        paddingVertical: 14, borderRadius: 16, backgroundColor: '#FF5733'
                                    }}
                                >
                                    {payMutation.isPending || statsMutation.isPending ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <>
                                            <CreditCard size={16} color="#fff" />
                                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 13, letterSpacing: 0.5 }}>RELEASE FUNDS</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
                        );
                    })()}

                    {drop.status === 'completed' && drop.paid && !alreadyRated && (
                        <View style={{ flex: 1, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
                            <TouchableOpacity
                                onPress={() => {
                                    if (onShowRating && acceptedSeeker) {
                                        onShowRating(acceptedApplicant!.seeker_id, acceptedSeeker.name || 'Seeker');
                                    }
                                }}
                                style={{
                                    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                    paddingVertical: 14, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#F3F4F6'
                                }}
                            >
                                <Star size={16} color="#fbbf24" fill="#fbbf24" />
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 13, letterSpacing: 0.5 }}>RATE WORKER</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            {/* Application Section */}
            {drop.status === 'open' ? (
                <View style={{ paddingHorizontal: 4 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>Applicants ({applicants.length})</Text>
                        {fetchingApps && <ActivityIndicator size="small" color="#FF5733" />}
                    </View>

                    {applicants.length === 0 && !fetchingApps && (
                        <View style={{ backgroundColor: '#F9FAFB', borderRadius: 20, padding: 24, alignItems: 'center', borderStyle: 'dashed', borderWidth: 2, borderColor: '#E5E7EB' }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5 }}>No Active Applications</Text>
                        </View>
                    )}

                    <View style={{ gap: 12 }}>
                        {applicants.map((a: Application) => {
                            const seeker: any = a.seeker || { name: 'Unknown', mobile: '', avatar_url: undefined };
                            const avatar = seeker.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${seeker.name}`;
                            const seekerSkills = seeker.available_for || [];
                            const matchingTags = (drop.tags || []).filter((t: string) => seekerSkills.includes(t));
                            const isMatch = matchingTags.length > 0;

                            return (
                                <View key={a.id} style={{ 
                                    backgroundColor: '#fff', borderRadius: 20, padding: 14,
                                    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 6, elevation: 1,
                                    flexDirection: 'row', alignItems: 'center', gap: 12
                                }}>
                                    <TouchableOpacity onPress={() => router.push(`/profile/user-profile?id=${a.seeker_id}` as any)}>
                                        <Image source={{ uri: avatar }} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#F3F4F6' }} />
                                    </TouchableOpacity>
                                    
                                    <View style={{ flex: 1 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 15 }} numberOfLines={1}>{seeker.name}</Text>
                                            {isMatch && (
                                                <View style={{ backgroundColor: '#ecfdf5', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#10b981', fontSize: 9 }}>MATCHED</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Medium', color: '#6B7280', fontSize: 12 }}>
                                            {isMatch ? `${matchingTags.length} Matched Skills` : 'Vendor Profile'}
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={() => {
                                            showModal({
                                                title: 'ACCEPT OFFER',
                                                message: `CONFIRM_ASSIGNMENT_TO_${seeker.name.toUpperCase()}?`,
                                                type: 'question',
                                                confirmLabel: 'GRANT',
                                                onConfirm: () => acceptMutation.mutate({ dropId: drop.id, seekerId: a.seeker_id })
                                            });
                                        }}
                                        disabled={acceptMutation.isPending}
                                        style={{
                                            backgroundColor: '#111', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 8,
                                        }}
                                    >
                                        {acceptMutation.isPending ? <ActivityIndicator size="small" color="#fff" /> : (
                                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 12 }}>ACCEPT</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            );
                        })}
                    </View>
                </View>
            ) : (
                acceptedSeeker && (
                    <View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, marginBottom: 12 }}>Assigned Worker</Text>
                        <View style={{ 
                            backgroundColor: '#fff', borderRadius: 24, padding: 16,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3,
                            flexDirection: 'row', alignItems: 'center', gap: 16
                        }}>
                            <TouchableOpacity onPress={() => router.push(`/profile/user-profile?id=${acceptedSeeker.id}` as any)}>
                                <Image source={{ uri: acceptedSeeker.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${acceptedSeeker.name}` }} style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#F3F4F6' }} />
                            </TouchableOpacity>
                            <View style={{ flex: 1 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>{acceptedSeeker.name}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Medium', color: '#4ade80', fontSize: 12 }}>MISSION_ACTIVE</Text>
                            </View>
                            <TouchableOpacity 
                                onPress={() => router.push(`/profile/user-profile?id=${acceptedSeeker.id}` as any)}
                                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <ArrowRight size={20} color="#111" />
                            </TouchableOpacity>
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
        RNLinking.openURL(url).catch(() => { });
    };

    const handleShare = async () => {
        if (!drop) return;
        try {
            const webUrl = `https://yaar.buzz/drop/${drop.id}`;
            const shareTitle = `⚡ ₹${drop.bounty?.toLocaleString('en-IN')} ${drop.type}: ${drop.title}`;
            await Share.share({ message: `${shareTitle}\n\nView Drop: ${webUrl}`, url: webUrl, title: shareTitle });
        } catch { }
    };

    // Animations
    const fadeAnim = React.useRef(new Animated.Value(0)).current;
    const translateY = React.useRef(new Animated.Value(20)).current;

    React.useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: 0, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true })
        ]).start();
    }, []);

    if (loading) return <SkeletonDropDetail />;

    if (!drop) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="dark" />
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 16 }}>Mission Node Not Found</Text>
            </View>
        );
    }

    const typeColor = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const hostName = drop.host?.name || 'Anonymous';
    const hostAvatar = drop.host?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${hostName}`;

    return (
        <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
            <StatusBar style="light" />

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <Animated.ScrollView contentContainerStyle={{ paddingBottom: 80 }} showsVerticalScrollIndicator={false} style={{ opacity: fadeAnim, transform: [{ translateY }] }}>
                    
                    {/* Header Image Cover */}
                    <View style={{ height: drop.image_url ? 340 : 160, backgroundColor: '#111' }}>
                        {drop.image_url && (
                             <Image source={{ uri: drop.image_url }} style={{ width: '100%', height: '100%', opacity: 0.85 }} contentFit="cover" transition={500} />
                        )}
                        <View style={{ position: 'absolute', top: 48, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <TouchableOpacity 
                                onPress={() => router.back()} 
                                style={{ backgroundColor: 'rgba(255,255,255,0.25)', padding: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }}
                            >
                                <ArrowLeft size={18} color="#fff" />
                            </TouchableOpacity>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                {isHost && drop.status === 'open' && (
                                    <TouchableOpacity 
                                        onPress={() => setIsEditModalOpen(true)} 
                                        style={{ backgroundColor: 'rgba(255,255,255,0.25)', padding: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }}
                                    >
                                        <Edit3 size={16} color="#fff" />
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity 
                                    onPress={handleShare} 
                                    style={{ backgroundColor: 'rgba(255,255,255,0.25)', padding: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }}
                                >
                                    <Share2 size={16} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Content Component Layer (Overlapping) */}
                    <View style={{ 
                        backgroundColor: '#F9FAFB', 
                        borderTopLeftRadius: 36, borderTopRightRadius: 36, 
                        marginTop: -32, paddingTop: 32, paddingHorizontal: 24, 
                        shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 8 
                    }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                            <View style={{ backgroundColor: `${typeColor.accent}15`, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: typeColor.accent, fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5 }}>{typeColor.label}</Text>
                            </View>
                            <View style={{ backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 2, elevation: 1 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#6B7280', fontSize: 9, textTransform: 'capitalize' }}>{drop.status}</Text>
                            </View>
                        </View>

                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 26, lineHeight: 32, marginBottom: 16 }}>
                            {drop.title}
                        </Text>

                        {/* Stats Row */}
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                            {drop.location_name && (
                                <TouchableOpacity onPress={handleOpenMap} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 2, elevation: 1 }}>
                                    <MapPin size={10} color="#FF5733" />
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 11 }}>{drop.location_name}</Text>
                                </TouchableOpacity>
                            )}
                            {drop.scheduled_at && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 2, elevation: 1 }}>
                                    <Clock size={10} color="#FF5733" />
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 11 }}>{formatScheduled(drop.scheduled_at)}</Text>
                                </View>
                            )}
                        </View>

                        {/* Bounty: Hero Card */}
                        <View style={{ 
                            marginBottom: 24, padding: 20, backgroundColor: '#fff', borderRadius: 20, alignItems: 'center',
                            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 2
                        }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#9CA3AF', fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>
                                {BOUNTY_LABELS[drop.type] || 'MISSION_BOUNTY'}
                            </Text>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 40, includeFontPadding: false }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
                        </View>

                        {/* Description */}
                        <Text style={sectionTitleStyle}>Mission Brief</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Medium', color: '#4B5563', fontSize: 15, lineHeight: 22, marginBottom: 24 }}>
                            {drop.description || 'No detailed instructions provided.'}
                        </Text>

                        {/* Tags */}
                        {drop.tags && drop.tags.length > 0 && (
                            <View style={{ marginBottom: 24 }}>
                                <Text style={sectionTitleStyle}>Required Skills</Text>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                                    {drop.tags.map(tag => (
                                        <View key={tag} style={{ backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.02, shadowRadius: 2, elevation: 1 }}>
                                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 11, textTransform: 'capitalize' }}>{tag}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        {/* Host Bio: Clean Profile Panel */}
                        <View style={{ paddingVertical: 16, borderTopWidth: 1, borderColor: '#F3F4F6', flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Image source={{ uri: hostAvatar }} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#F3F4F6' }} />
                            <View style={{ flex: 1 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#9CA3AF', fontSize: 9, letterSpacing: 0.5 }}>COLLECTIVE_HOST</Text>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 16 }}>{hostName}</Text>
                            </View>
                            <TouchableOpacity style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                <ArrowRight size={16} color="#111" />
                            </TouchableOpacity>
                        </View>

                        {/* Host Control Center (Conditional) */}
                        {isHost && (
                            <View style={{ marginTop: 24 }}>
                                <HostControls drop={drop} onRefresh={refetch} showModal={showModal} closeModal={closeModal} setModalLoading={setModalLoading} onShowRating={(rateeId, name) => setRatingTarget({ rateeId, name })} alreadyRated={alreadyRated} incrementReputationMutation={incrementReputationMutation} />
                            </View>
                        )}
                    </View>
                </Animated.ScrollView>
            </SafeAreaView>

            {/* Bottom Button (Floating Premium Pill) */}
            {!isHost && drop.status === 'open' && (
                <View style={{ position: 'absolute', bottom: 32, left: 24, right: 24 }}>
                    <View style={{ borderRadius: 32, backgroundColor: hasApplied ? '#E5E7EB' : '#111' }}>
                        <TouchableOpacity
                            onPress={handleApply}
                            disabled={hasApplied || applyMutation.isPending}
                            style={{
                                height: 60, alignItems: 'center', justifyContent: 'center', borderRadius: 32
                            }}
                        >
                            {applyMutation.isPending ? <ActivityIndicator color="#fff" /> : (
                                <Text style={{ fontFamily: 'Syne-Bold', color: hasApplied ? '#9CA3AF' : '#fff', fontSize: 16, letterSpacing: 1 }}>
                                    {hasApplied ? 'ALREADY APPLIED' : 'APPLY FOR MISSION'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            <RatingModal visible={!!ratingTarget} onClose={() => setRatingTarget(null)} onSubmit={async (rating, comment) => {
                if (!ratingTarget || !id) return;
                try {
                    await ratingMutation.mutateAsync({ dropId: id, rateeId: ratingTarget.rateeId, rating, comment });
                    setRatingTarget(null);
                    showToast({ message: 'RATING_TRANSMITTED_SUCCESSFULLY', type: 'success' });
                } catch (e: any) {
                    showToast({ message: 'FAILED_TO_SUBMIT_RATING', type: 'error' });
                }
            }} targetName={ratingTarget?.name || 'USER'} />

            <ReportModal isVisible={isReportModalVisible} onClose={() => setIsReportModalVisible(false)} reportedId={drop.id} type="drop" />
            <ConfirmationModal isVisible={modalConfig.visible} onClose={closeModal} onConfirm={modalConfig.onConfirm} title={modalConfig.title} message={modalConfig.message} confirmLabel={modalConfig.confirmLabel} type={modalConfig.type} loading={modalConfig.loading} />
            <Modal visible={isEditModalOpen} animationType="slide" presentationStyle="pageSheet">
                <View style={{ flex: 1, backgroundColor: '#F9FAFB', padding: 20 }}>
                    <TouchableOpacity onPress={() => setIsEditModalOpen(false)} style={{ alignSelf: 'flex-end', padding: 12, backgroundColor: '#fff', borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
                        <X size={20} color="#000" />
                    </TouchableOpacity>
                    <CreateDrop onClose={() => setIsEditModalOpen(false)} initialDrop={drop} />
                </View>
            </Modal>
        </View>
    );
}

const sectionTitleStyle = { fontFamily: 'Syne-Bold', color: '#111', fontSize: 11, textTransform: 'uppercase' as const, letterSpacing: 1.5, marginBottom: 10 };
