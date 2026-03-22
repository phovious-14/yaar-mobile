import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CheckCircle, Clock, CreditCard, Edit3, MapPin, Share2, Star, User, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Platform, Linking as RNLinking, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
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
    Work: { accent: '#C1FF72', bg: 'rgba(193,255,114,0.08)', border: 'rgba(193,255,114,0.3)', label: 'WORK' },
    Instant: { accent: '#FBBF24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.3)', label: 'INSTANT' },
    Hire: { accent: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.3)', label: 'JOB' },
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
                title: 'Updated',
                message: `Drop is now "${newStatus}"`,
                type: 'success',
                confirmLabel: 'OK',
                onConfirm: () => {
                    closeModal();
                    onRefresh();
                }
            });
        } catch (e: any) {
            showModal({
                title: 'Error',
                message: e.message || 'Failed to update',
                type: 'error',
                confirmLabel: 'OK',
                onConfirm: closeModal
            });
        }
    };

    return (
        <View style={{ backgroundColor: Theme.colors.card, borderRadius: Theme.radius.lg, borderWidth: 1, borderColor: Theme.colors.border.default, padding: Theme.spacing[4] }}>
            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: Theme.colors.text.muted, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Theme.spacing[3] }}>
                Host Controls
            </Text>

            {/* Status Actions */}
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                {drop.status === 'open' && (
                    <TouchableOpacity
                        onPress={() => {
                            showModal({
                                title: 'Cancel Drop',
                                message: `Are you sure you want to cancel this drop?`,
                                type: 'question',
                                confirmLabel: 'YES, CANCEL',
                                onConfirm: () => handleStatusChange('cancelled')
                            });
                        }}
                        disabled={statusMutation.isPending}
                        style={{
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Theme.spacing[1.5],
                            paddingVertical: Theme.spacing[2.5], borderRadius: Theme.radius.md,
                            backgroundColor: 'rgba(239,68,68,0.08)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.15)',
                        }}
                    >
                        {statusMutation.isPending && statusMutation.variables?.status === 'cancelled' ? (
                            <ActivityIndicator size="small" color="#ef4444" />
                        ) : (
                            <>
                                <X size={14} color="#ef4444" />
                                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: '#ef4444', fontSize: 11 }}>CANCEL</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {drop.status === 'active' && (
                    <TouchableOpacity
                        onPress={() => {
                            showModal({
                                title: 'Complete Drop',
                                message: `Mark this drop as completed?`,
                                type: 'question',
                                confirmLabel: 'COMPLETE',
                                onConfirm: async () => {
                                    try {
                                        await handleStatusChange('completed');
                                        // Use mutation for invalidation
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
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Theme.spacing[1.5],
                            paddingVertical: Theme.spacing[2.5], borderRadius: Theme.radius.md,
                            backgroundColor: 'rgba(167,139,250,0.08)', borderWidth: 1, borderColor: 'rgba(167,139,250,0.15)',
                        }}
                    >
                        {statusMutation.isPending && statusMutation.variables?.status === 'completed' ? (
                            <ActivityIndicator size="small" color="#a78bfa" />
                        ) : (
                            <>
                                <CheckCircle size={14} color="#a78bfa" />
                                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: '#a78bfa', fontSize: 11 }}>COMPLETE</Text>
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

                            // Update financial stats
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
                            showModal({ title: 'Error', message: e.message, type: 'error', confirmLabel: 'OK', onConfirm: closeModal });
                        }
                    };

                    return (
                        <TouchableOpacity
                            onPress={() => {
                                showModal({
                                    title: 'Confirm Payment',
                                    message: `Confirm that you have paid ₹${drop.bounty?.toLocaleString('en-IN')} to ${seekerName}?`,
                                    type: 'question',
                                    confirmLabel: 'YES, PAID',
                                    onConfirm: handlePay
                                });
                            }}
                            disabled={payMutation.isPending || statsMutation.isPending}
                            style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Theme.spacing[1.5],
                                paddingVertical: Theme.spacing[2.5], borderRadius: Theme.radius.md,
                                backgroundColor: 'rgba(34,197,94,0.08)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.15)',
                            }}
                        >
                            {payMutation.isPending || statsMutation.isPending ? (
                                <ActivityIndicator size="small" color="#22c55e" />
                            ) : (
                                <>
                                    <CreditCard size={14} color="#22c55e" />
                                    <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: '#22c55e', fontSize: 11 }}>PAY</Text>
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
                            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Theme.spacing[1.5],
                            paddingVertical: Theme.spacing[2.5], borderRadius: Theme.radius.md,
                            backgroundColor: 'rgba(251,191,36,0.08)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.15)',
                        }}
                    >
                        <Star size={14} color="#FBBF24" fill="#FBBF24" />
                        <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: '#FBBF24', fontSize: 11 }}>RATE SEEKER</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Application List */}
            {drop.status === 'open' ? (
                <>
                    <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.primary, fontSize: Theme.typography.fontSize.base, marginBottom: Theme.spacing[2.5] }}>
                        Applicants ({applicants.length})
                    </Text>
                    {fetchingApps && <ActivityIndicator size="small" color={Theme.colors.text.primary} />}
                    {!fetchingApps && applicants.length === 0 && (
                        <Text style={{ fontFamily: Theme.typography.fontFamily.outfit, color: Theme.colors.text.dim, fontSize: Theme.typography.fontSize.sm, fontStyle: 'italic' }}>
                            No applications yet.
                        </Text>
                    )}

                    {applicants.map((a: Application) => {
                        const seeker: any = a.seeker || { name: 'Unknown', mobile: '', avatar_url: undefined };
                        const avatar = seeker.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${seeker.name}`;

                        // Smart Matching Logic
                        const seekerSkills = seeker.available_for || [];
                        const dropTags = drop.tags || [];
                        const matchingTags = dropTags.filter((tag: string) => seekerSkills.includes(tag));
                        const isMatch = matchingTags.length > 0;

                        return (
                            <View key={a.id} style={{
                                flexDirection: 'row', alignItems: 'center', paddingVertical: Theme.spacing[3],
                                borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle
                            }}>
                                <TouchableOpacity onPress={() => router.push(`/profile/user-profile?id=${a.seeker_id}` as any)}>
                                    <Image
                                        source={{ uri: avatar }}
                                        style={{ width: 32, height: 32, borderRadius: Theme.radius.sm, marginRight: Theme.spacing[2.5] }}
                                        contentFit="cover"
                                        transition={300}
                                    />
                                </TouchableOpacity>
                                <View style={{ flex: 1 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1.5] }}>
                                        <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.secondary, fontSize: Theme.typography.fontSize.base }}>{seeker.name}</Text>
                                        {isMatch && (
                                            <View style={{
                                                backgroundColor: 'rgba(193, 255, 114, 0.1)',
                                                borderWidth: 1, borderColor: 'rgba(193, 255, 114, 0.3)',
                                                borderRadius: 4, paddingHorizontal: 4, paddingVertical: 1
                                            }}>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#C1FF72', fontSize: 8, textTransform: 'uppercase' }}>
                                                    ⚡ Match
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1.5], marginTop: Theme.spacing[0.5] }}>
                                        {isMatch && (
                                            <Text style={{ fontFamily: Theme.typography.fontFamily.outfit, color: Theme.colors.text.muted, fontSize: Theme.typography.fontSize.xs }} numberOfLines={1}>
                                                Matches: {matchingTags.join(', ')}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                                <View style={{ flexDirection: 'row', gap: Theme.spacing[1.5] }}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            showModal({
                                                title: 'Accept Applicant',
                                                message: `Accept ${seeker.name} for this drop?`,
                                                type: 'question',
                                                confirmLabel: 'ACCEPT',
                                                onConfirm: () => acceptMutation.mutate({ dropId: drop.id, seekerId: a.seeker_id })
                                            });
                                        }}
                                        disabled={acceptMutation.isPending}
                                        style={{
                                            paddingHorizontal: Theme.spacing[3], height: 32, borderRadius: Theme.radius.sm,
                                            backgroundColor: Theme.colors.accent, alignItems: 'center', justifyContent: 'center',
                                            opacity: acceptMutation.isPending ? 0.7 : 1
                                        }}
                                    >
                                        {acceptMutation.isPending ? <ActivityIndicator size="small" color="#000" /> : (
                                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: '#000', fontSize: 10 }}>ACCEPT</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })}
                </>
            ) : (
                acceptedSeeker && (
                    <View style={{ marginTop: Theme.spacing[2] }}>
                        <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.primary, fontSize: Theme.typography.fontSize.base, marginBottom: Theme.spacing[2.5] }}>
                            Assigned To
                        </Text>
                        <View style={{
                            flexDirection: 'row', alignItems: 'center', padding: Theme.spacing[3], borderRadius: Theme.radius.md,
                            backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: Theme.colors.border.subtle
                        }}>
                            <TouchableOpacity onPress={() => router.push(`/profile/user-profile?id=${acceptedSeeker.id}` as any)}>
                                <Image
                                    source={{ uri: acceptedSeeker.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${acceptedSeeker.name}` }}
                                    style={{ width: 36, height: 36, borderRadius: Theme.radius.sm, marginRight: Theme.spacing[2.5] }}
                                    contentFit="cover"
                                    transition={300}
                                />
                            </TouchableOpacity>
                            <View style={{ flex: 1 }}>
                                <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.primary, fontSize: Theme.typography.fontSize.base }}>{acceptedSeeker.name}</Text>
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
    const { data: drop, isLoading: loading } = useDrop(id!);
    const { data: hasApplied = false } = useCheckIfApplied(id!);
    const applyMutation = useApplyToDrop();
    const { showToast } = useToast();
    const { data: alreadyRated = false } = useHasRated(id);
    const { data: ratings = [] } = useDropRatings(id);
    const ratingMutation = useSubmitRating();

    const isHost = drop && user ? drop.host_id === user.id : false;
    const isSeeker = drop && user ? drop.worker_id === user.id : false;

    // Rating modal state
    const [ratingTarget, setRatingTarget] = useState<{ rateeId: string; name: string } | null>(null);

    // Modal state
    const [modalConfig, setModalConfig] = useState<{
        visible: boolean;
        title: string;
        message: string;
        confirmLabel?: string;
        type: ModalType;
        onConfirm?: () => void;
        loading?: boolean;
    }>({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        loading: false,
    });

    const showModal = (config: Omit<typeof modalConfig, 'visible'>) => setModalConfig({ ...config, visible: true, loading: false });
    const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false, loading: false }));
    const setModalLoading = (loading: boolean) => setModalConfig(prev => ({ ...prev, loading }));

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isReportModalVisible, setIsReportModalVisible] = useState(false);

    // Hooks for actions
    const incrementReputationMutation = useIncrementReputation();

    const executeApply = async () => {
        if (!drop) return;
        try {
            await applyMutation.mutateAsync({ dropId: drop.id });
            showModal({
                title: 'Success!',
                message: 'Application sent! The host will review it shortly.',
                type: 'success',
                confirmLabel: 'OK',
                onConfirm: () => {
                    closeModal();
                    router.back();
                }
            });
        } catch (e: any) {
            if (e.message === 'RATE_LIMIT_SILENT') return;

            if (e.message?.includes('duplicate key value') || e.code === '23505') {
                showModal({
                    title: 'Already Applied',
                    message: 'You have already applied to this drop.',
                    type: 'info',
                    confirmLabel: 'OK',
                    onConfirm: closeModal
                });
            } else {
                showModal({
                    title: 'Error',
                    message: 'Failed to apply: ' + (e.message || 'Unknown error'),
                    type: 'error',
                    confirmLabel: 'OK',
                    onConfirm: closeModal
                });
            }
        }
    };

    const handleApply = async () => {
        if (!drop) return;

        // Authentication Check
        if (!user) {
            showModal({
                title: 'Sign In Required',
                message: 'You need to be signed in to apply for drops.',
                type: 'info',
                confirmLabel: 'Sign In',
                onConfirm: () => {
                    closeModal();
                    // Small delay to allow modal to close smoothly
                    setTimeout(() => signInWithGoogle(), 300);
                }
            });
            return;
        }

        // Check if profile is complete
        if (!profile?.name || !profile?.mobile) {
            showModal({
                title: 'Complete Profile',
                message: 'You need to complete your profile (Name & Mobile) before applying.',
                type: 'info',
                confirmLabel: 'Go to Profile',
                onConfirm: () => {
                    closeModal();
                    router.push('/profile/edit');
                }
            });
            return;
        }

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { count } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('seeker_id', user.id)
            .gte('created_at', startOfMonth.toISOString());

        if (count !== null && count >= 10) {
            showToast({ message: 'Monthly limit reached: You can only apply to 10 missions per month.', type: 'error' });
            return;
        }

        showModal({
            title: 'Confirm Application',
            message: `Do you want to apply for "${drop.title}"?`,
            type: 'question',
            confirmLabel: 'APPLY NOW',
            onConfirm: executeApply
        });
    };

    const handleOpenMap = () => {
        if (!drop || drop.location_lat == null || drop.location_lng == null) return;

        const lat = drop.location_lat;
        const lng = drop.location_lng;
        const label = drop.location_name || 'Drop Location';

        // Google Maps Universal URL for Directions
        // Omitting 'origin' automatically uses the device's current location as the starting point.
        const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

        if (url) {
            RNLinking.openURL(url).catch(err => {
                console.error("Failed to open maps:", err);
            });
        }
    };

    const handleShare = async () => {
        if (!drop) return;

        try {
            // Use expo-linking to generate the correct URL for the environment
            const appUrl = Linking.createURL(`drop/${drop.id}`);
            const webUrl = `https://yaar.buzz/drop/${drop.id}`;
            const bountyLabel = BOUNTY_LABELS[drop.type] || 'Bounty';
            const formattedBounty = `₹${drop.bounty?.toLocaleString('en-IN')}`;

            const shareTitle = `⚡ ${formattedBounty} ${drop.type}: ${drop.title}`;
            const shareDescription = drop.description ? `\n\n${drop.description}` : '';

            // On iOS/Android, showing both links ensures it works even if universal links aren't verified yet
            const message = Platform.select({
                ios: `${shareTitle}${shareDescription}\n\nView Drop: ${webUrl}\nApp Link: ${appUrl}`,
                android: `${shareTitle}${shareDescription}\n\nCategory: ${drop.type}\n${bountyLabel}: ${formattedBounty}\n\nView it on Yaar: ${webUrl}\nApp Link: ${appUrl}\n\nJoin the local gig economy on Yaar! 🚀`,
                default: `${shareTitle}${shareDescription}\n\nView: ${webUrl}`
            });

            const result = await Share.share({
                message: message || '',
                url: webUrl, // Required for iOS to show link preview/metadata
                title: shareTitle,
            });

            if (result.action === Share.sharedAction) {
                // Shared successfully
            }
        } catch (error: any) {
            showToast({ message: 'Failed to share drop', type: 'error' });
        }
    };

    if (loading) {
        return <SkeletonDropDetail />;
    }

    if (!drop) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="light" />
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#ddd', fontSize: 16 }}>Drop not found</Text>
            </View>
        );
    }

    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const hostName = drop.host?.name || 'Anonymous';
    const hostAvatar = drop.host?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${hostName}`;
    const createdAt = drop.created_at ? new Date(drop.created_at) : null;
    const isExpired = drop.status === 'open' && drop.scheduled_at ? new Date(new Date(drop.scheduled_at).getTime() + 3600000) < new Date() : false;

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            {/* Accent bar */}
            <View style={{ height: 3, backgroundColor: colors.accent, opacity: 0.7 }} />

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>

                    {/* Top Bar */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Theme.spacing[4], paddingVertical: Theme.spacing[3] }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1.5] }}>
                            <ArrowLeft size={20} color={Theme.colors.text.primary} />
                            <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.muted, fontSize: 13 }}>Back</Text>
                        </TouchableOpacity>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1] }}>
                            {isHost && drop.status === 'open' && (
                                <TouchableOpacity
                                    onPress={() => setIsEditModalOpen(true)}
                                    style={{ padding: Theme.spacing[2] }}
                                >
                                    <Edit3 size={18} color={colors.accent} />
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity
                                onPress={handleShare}
                                style={{ padding: Theme.spacing[2] }}
                            >
                                <Share2 size={18} color={Theme.colors.text.dim} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setIsReportModalVisible(true)}
                                style={{ padding: Theme.spacing[2], marginLeft: Theme.spacing[2] }}
                            >
                                <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: '#EF4444', fontSize: 13 }}>Report</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Hero Image */}
                    {drop.image_url && (
                        <View style={{ marginHorizontal: Theme.spacing[5], marginBottom: Theme.spacing[4], marginTop: Theme.spacing[1], borderRadius: Theme.radius.xl, overflow: 'hidden', height: 200 }}>
                            <Image
                                source={{ uri: drop.image_url }}
                                style={{ width: '100%', height: '100%' }}
                                contentFit="cover"
                                transition={500}
                            />
                        </View>
                    )}

                    {/* Type Badge + Status + Expired */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2], paddingHorizontal: Theme.spacing[5], marginBottom: Theme.spacing[2], flexWrap: 'wrap' }}>
                        <View style={{
                            paddingHorizontal: Theme.spacing[2.5], paddingVertical: Theme.spacing[1], borderRadius: Theme.radius.sm,
                            backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                        }}>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: colors.accent, fontSize: 10, letterSpacing: 1 }}>
                                {colors.label}
                            </Text>
                        </View>
                        <View style={{
                            paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                            backgroundColor: drop.status === 'open' ? 'rgba(34,197,94,0.1)'
                                : drop.status === 'active' ? 'rgba(59,130,246,0.1)'
                                    : drop.status === 'completed' ? 'rgba(167,139,250,0.1)'
                                        : 'rgba(255,255,255,0.05)',
                            borderWidth: 1,
                            borderColor: drop.status === 'open' ? 'rgba(34,197,94,0.2)'
                                : drop.status === 'active' ? 'rgba(59,130,246,0.2)'
                                    : drop.status === 'completed' ? 'rgba(167,139,250,0.2)'
                                        : 'rgba(255,255,255,0.08)',
                        }}>
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold', fontSize: 9, letterSpacing: 1, textTransform: 'uppercase',
                                color: drop.status === 'open' ? '#22c55e'
                                    : drop.status === 'active' ? '#3b82f6'
                                        : drop.status === 'completed' ? '#a78bfa'
                                            : '#ddd',
                            }}>
                                {drop.status}
                            </Text>
                        </View>
                        {isExpired && (
                            <View style={{
                                paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                                backgroundColor: 'rgba(239,68,68,0.1)',
                                borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)',
                            }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ef4444', fontSize: 9, letterSpacing: 1 }}>
                                    EXPIRED
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Title */}
                    <Text style={{
                        fontFamily: Theme.typography.fontFamily.syne, color: Theme.colors.text.primary, fontSize: Theme.typography.fontSize['3xl'], lineHeight: 32,
                        paddingHorizontal: Theme.spacing[5], marginBottom: Theme.spacing[1.5],
                    }}>{drop.title}</Text>

                    {/* Location + Time */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[3], paddingHorizontal: Theme.spacing[5], marginBottom: Theme.spacing[5] }}>
                        {drop.location_name && (
                            <TouchableOpacity
                                onPress={handleOpenMap}
                                activeOpacity={0.6}
                                style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1] }}
                            >
                                <MapPin size={12} color={colors.accent} />
                                <Text style={{
                                    fontFamily: Theme.typography.fontFamily.outfitMedium,
                                    color: colors.accent,
                                    fontSize: 12,
                                    textDecorationLine: 'underline',
                                    textDecorationStyle: 'dotted'
                                }}>
                                    {drop.location_name}
                                </Text>
                            </TouchableOpacity>
                        )}
                        {drop.scheduled_at && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1] }}>
                                <Clock size={12} color={Theme.colors.text.dim} />
                                <Text style={{ fontFamily: Theme.typography.fontFamily.outfit, color: Theme.colors.text.dim, fontSize: 12 }}>
                                    {formatScheduled(drop.scheduled_at)}
                                </Text>
                            </View>
                        )}
                    </View>


                    {/* ──── Bounty Card ──── */}
                    <View style={{
                        marginHorizontal: Theme.spacing[5], marginBottom: Theme.spacing[5],
                        borderRadius: Theme.radius.xl, overflow: 'hidden',
                        backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default,
                    }}>
                        <View style={{ height: 2, backgroundColor: colors.accent, opacity: 0.5 }} />
                        <View style={{ padding: Theme.spacing[5], alignItems: 'center' }}>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: Theme.colors.text.dim, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', marginBottom: Theme.spacing[1] }}>
                                {BOUNTY_LABELS[drop.type] || 'Bounty'}
                            </Text>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: colors.accent, fontSize: Theme.typography.fontSize['4xl'] }}>
                                ₹{drop.bounty?.toLocaleString('en-IN')}
                            </Text>
                            <View style={{ backgroundColor: 'rgba(34,197,94,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginTop: Theme.spacing[2], marginBottom: Theme.spacing[1] }}>
                                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: '#22c55e', fontSize: Theme.typography.fontSize.xs }}>
                                    ✨ Platform Fee Waived (Save ₹{((drop.bounty || 0) * 0.2).toLocaleString('en-IN')})
                                </Text>
                            </View>
                            {drop.status !== 'open' && <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1], marginTop: Theme.spacing[2],
                                paddingHorizontal: Theme.spacing[2], paddingVertical: Theme.spacing[0.5], borderRadius: Theme.radius.sm, alignSelf: 'center',
                                backgroundColor: drop.paid ? 'rgba(34,197,94,0.1)' : 'rgba(251,191,36,0.1)',
                            }}>
                                <CreditCard size={10} color={drop.paid ? '#22c55e' : '#FBBF24'} />
                                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: drop.paid ? '#22c55e' : '#FBBF24', fontSize: 9, letterSpacing: 0.5 }}>
                                    {drop.paid ? 'PAID' : 'PAYMENT PENDING'}
                                </Text>
                            </View>}
                        </View>
                    </View>

                    {/* ──── Description ──── */}
                    {drop.description && (
                        <View style={{ paddingHorizontal: Theme.spacing[5], marginBottom: Theme.spacing[5] }}>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: Theme.colors.text.muted, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Theme.spacing[2] }}>
                                Details
                            </Text>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.outfit, color: Theme.colors.text.secondary, fontSize: 14, lineHeight: 22 }}>
                                {drop.description}
                            </Text>
                        </View>
                    )}

                    {/* ──── Tags ──── */}
                    {drop.tags && drop.tags.length > 0 && (
                        <View style={{ paddingHorizontal: Theme.spacing[5], marginBottom: Theme.spacing[6] }}>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: Theme.colors.text.muted, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Theme.spacing[2] }}>
                                Tags
                            </Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Theme.spacing[1.5] }}>
                                {drop.tags.map(tag => (
                                    <View key={tag} style={{
                                        paddingHorizontal: Theme.spacing[2.5], paddingVertical: Theme.spacing[1.25] || 5, borderRadius: Theme.radius.sm,
                                        backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: Theme.colors.border.subtle,
                                    }}>
                                        <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: Theme.colors.text.dim, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                            {tag}
                                        </Text>
                                    </View>
                                    ))}
                            </View>
                        </View>
                    )}

                    {/* ──── Divider ──── */}
                    <View style={{ height: 1, backgroundColor: Theme.colors.border.subtle, marginHorizontal: 20, marginBottom: 20 }} />

                    {/* ──── Host Controls (Only for Host) ──── */}
                    {isHost && (
                        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                            <HostControls
                                drop={drop}
                                onRefresh={() => { }}
                                showModal={showModal}
                                closeModal={closeModal}
                                setModalLoading={setModalLoading}
                                onShowRating={(rateeId, name) => {
                                    setRatingTarget({ rateeId, name });
                                }}
                                alreadyRated={alreadyRated}
                                incrementReputationMutation={incrementReputationMutation}
                            />
                        </View>
                    )}

                    <ReportModal
                        isVisible={isReportModalVisible}
                        onClose={() => setIsReportModalVisible(false)}
                        reportedId={drop.id}
                        type="drop"
                    />

                    {/* ──── Ratings Section ──── */}
                    {drop.status === 'completed' && drop.paid && ratings.length > 0 && (
                        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 16, marginBottom: 12 }}>
                                Ratings ({ratings.length})
                            </Text>
                            <View style={{ gap: 12 }}>
                                {ratings.map((r: any) => (
                                    <View key={r.id} style={{
                                        backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 14,
                                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                                    }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                            <Image
                                                source={{ uri: r.rater?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${r.rater?.name}` }}
                                                style={{ width: 28, height: 28, borderRadius: 10 }}
                                            />
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ fontFamily: 'Outfit-Medium', color: '#ddd', fontSize: 13 }}>
                                                    {r.rater?.name || 'User'}
                                                </Text>
                                                <View style={{ flexDirection: 'row', gap: 2 }}>
                                                    {[1, 2, 3, 4, 5].map(i => (
                                                        <Star
                                                            key={i}
                                                            size={10}
                                                            color={i <= r.rating ? '#FBBF24' : 'rgba(255,255,255,0.1)'}
                                                            fill={i <= r.rating ? '#FBBF24' : 'transparent'}
                                                        />
                                                    ))}
                                                </View>
                                            </View>
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#bbb', fontSize: 10 }}>
                                                {new Date(r.created_at).toLocaleDateString()}
                                            </Text>
                                        </View>
                                        {r.comment && (
                                            <Text style={{ fontFamily: 'Outfit-Regular', color: '#aaa', fontSize: 13, lineHeight: 18 }}>
                                                "{r.comment}"
                                            </Text>
                                        )}
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* ──── Host Card (hidden for host) ──── */}
                    {!isHost && (
                        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#bbb', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
                                Posted by
                            </Text>
                            <View style={{
                                backgroundColor: '#0D0D0D', borderRadius: 16,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', padding: 16,
                            }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                                    <TouchableOpacity onPress={() => router.push(`/profile/user-profile?id=${drop.host_id}` as any)}>
                                        <View style={{
                                            width: 52, height: 52, borderRadius: 16,
                                            backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                                            alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                                        }}>
                                            <Image source={{ uri: hostAvatar }} style={{ width: 44, height: 44, borderRadius: 12 }} contentFit="cover" />
                                        </View>
                                    </TouchableOpacity>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 16 }}>{hostName}</Text>
                                    </View>
                                </View>

                                {/* Contact Info */}
                                <View style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 12, gap: 10 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                        <User size={14} color="rgba(255,255,255,0.3)" />
                                        <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
                                            Member since {createdAt ? createdAt.getFullYear() : '2025'}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    )}

                </ScrollView>

                {/* ──── Bottom CTA (Seekers only) ──── */}
                {!isHost && (
                    <View style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0,
                        paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 32,
                        backgroundColor: 'rgba(0,0,0,0.9)',
                        borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)',
                    }}>
                        <View style={{ flexDirection: 'row', gap: 10 }}>

                            {/* Apply Button */}
                            <TouchableOpacity
                                onPress={handleApply}
                                disabled={applyMutation.isPending || hasApplied || drop.status !== 'open' || isExpired}
                                style={{
                                    flex: 2, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
                                    backgroundColor: drop.status !== 'open' || hasApplied || isExpired ? '#333' : colors.accent,
                                    flexDirection: 'row', gap: 8,
                                    opacity: applyMutation.isPending ? 0.7 : 1,
                                }}
                            >
                                {applyMutation.isPending ? <ActivityIndicator color="#000" /> : (
                                    <Text style={{ fontFamily: 'Outfit-Bold', color: hasApplied || isExpired ? '#ddd' : '#000', fontSize: 15 }}>
                                        {isExpired ? 'Expired' : drop.status !== 'open' ? 'Closed' : hasApplied ? 'Applied' : drop.type === 'Hire' ? 'Apply Now' : drop.type === 'Dating' ? 'Let\'s Meet' : 'Apply Drop'}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </SafeAreaView>

            {/* Seeker Rate Host button */}
            {isSeeker && drop.status === 'completed' && drop.paid && !alreadyRated && (
                <View style={{ position: 'absolute', bottom: 100, left: 20, right: 20 }}>
                    <TouchableOpacity
                        onPress={() => setRatingTarget({ rateeId: drop.host_id, name: drop.host?.name || 'Host' })}
                        style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                            paddingVertical: 14, borderRadius: 14,
                            backgroundColor: 'rgba(251,191,36,0.1)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.2)',
                        }}
                    >
                        <Star size={16} color="#FBBF24" fill="#FBBF24" />
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FBBF24', fontSize: 13 }}>RATE HOST</Text>
                    </TouchableOpacity>
                </View>
            )}

            <ConfirmationModal
                {...modalConfig}
                isVisible={modalConfig.visible}
                onClose={closeModal}
            />

            <RatingModal
                visible={!!ratingTarget}
                targetName={ratingTarget?.name || ''}
                onSubmit={async (rating, comment) => {
                    if (!ratingTarget || !drop) return;
                    await ratingMutation.mutateAsync({
                        dropId: drop.id,
                        rateeId: ratingTarget.rateeId,
                        rating,
                        comment,
                    });
                    setRatingTarget(null);
                    showModal({ title: 'Thanks!', message: 'Your rating has been submitted.', type: 'success', confirmLabel: 'OK', onConfirm: closeModal });
                }}
                onClose={() => setRatingTarget(null)}
            />

            <Modal
                visible={isEditModalOpen}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setIsEditModalOpen(false)}
            >
                <View style={{ flex: 1, backgroundColor: '#000', padding: 20 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 10 }}>
                        <TouchableOpacity onPress={() => setIsEditModalOpen(false)}>
                            <Text style={{ fontFamily: 'Outfit-Bold', color: colors.accent }}>Close</Text>
                        </TouchableOpacity>
                    </View>
                    <CreateDrop
                        onClose={() => setIsEditModalOpen(false)}
                        initialDrop={drop}
                    />
                </View>
            </Modal>
        </View>
    );
}
