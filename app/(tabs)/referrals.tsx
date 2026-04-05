import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CheckCircle2, Copy, Gift, Info, Share2, Sparkles, Users } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    Share,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { useProfile } from '../../hooks/use-profile';
import { useActivateReferral, useEnsureReferralCode, useReferralStats } from '../../hooks/use-referrals';

export default function ReferralDashboard() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const { data: profile, isLoading: pLoading, isError: pError, refetch: pRefetch } = useProfile(user?.id);
    const { data: stats, isLoading: sLoading, isError: sError, refetch: sRefetch } = useReferralStats(user?.id);
    const activateMutation = useActivateReferral();
    const ensureCodeMutation = useEnsureReferralCode();

    const [referralCode, setReferralCode] = useState('');
    const [copied, setCopied] = useState(false);
    const [showHowItWorks, setShowHowItWorks] = useState(false);

    // Auto-repair missing referral code for legacy users
    useEffect(() => {
        if (profile && !profile.referral_code && user?.id && !ensureCodeMutation.isPending) {
            ensureCodeMutation.mutate(user.id);
        }
    }, [profile, user?.id]);

    const isLoading = authLoading || pLoading || sLoading;
    const isError = pError || sError;

    const handleRetry = () => {
        pRefetch();
        sRefetch();
    };

    const handleShare = async () => {
        if (!profile?.referral_code) return;
        try {
            const shareUrl = `https://yaar.buzz/join?ref=${profile.referral_code}`;
            const message = `Join me on Yaar! 🚀\n\nUse my referral code: ${profile.referral_code}\n\nJoin here: ${shareUrl}`;
            await Share.share({
                message,
                title: 'Join Yaar',
                url: shareUrl
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleCopy = async () => {
        if (!profile?.referral_code) return;
        await Clipboard.setStringAsync(profile.referral_code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleActivate = async () => {
        if (!user || !referralCode.trim()) return;

        // Extract code if it's a link
        let code = referralCode.trim();
        if (code.includes('?ref=')) {
            code = code.split('?ref=')[1].split('&')[0];
        } else if (code.includes('/join/')) {
            code = code.split('/join/')[1].split('?')[0];
        }

        try {
            await activateMutation.mutateAsync({
                userId: user.id,
                code: code.toUpperCase()
            });
            setReferralCode('');
        } catch (error: any) {
            alert(error.message);
        }
    };

    if (isLoading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="dark" />
                <ActivityIndicator size="large" color="#111" />
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', marginTop: 16 }}>SYNCING NETWORK...</Text>
            </View>
        );
    }

    if (isError || (!user && !authLoading)) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                <StatusBar style="dark" />
                <Gift size={48} color="#111" style={{ opacity: 0.1, marginBottom: 20 }} />
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24, textAlign: 'center' }}>
                    {isError ? 'Connection Error' : 'Auth Required'}
                </Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, textAlign: 'center', marginTop: 12, lineHeight: 20 }}>
                    {isError ? 'Failed to synchronize your referral network. Please check your connection.' : 'Access restricted. Please sign in to view your rewards.'}
                </Text>
                <TouchableOpacity
                    onPress={isError ? handleRetry : () => router.push('/(tabs)/hub')}
                    style={{ 
                        marginTop: 32, backgroundColor: '#111', 
                        paddingHorizontal: 40, paddingVertical: 16, 
                        borderRadius: 28,
                        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4
                    }}
                >
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff' }}>{isError ? 'Retry Sync' : 'Return to Hub'}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Header */}
                <View style={{ 
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
                    paddingHorizontal: 20, paddingVertical: 24,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 32 }}>Referrals</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => setShowHowItWorks(true)}
                        style={{ 
                            width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', 
                            alignItems: 'center', justifyContent: 'center',
                            shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
                        }}
                    >
                        <Info size={20} color="#111" />
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>

                    {/* Activation Section (One-time): Lifted Card */}
                    {!profile?.referral_activated && (
                        <View style={{ marginBottom: 32, marginTop: 10 }}>
                            <View style={{
                                padding: 24, borderRadius: 24,
                                backgroundColor: '#fff',
                                shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5
                            }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                                    <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                        <Gift size={20} color="#111" />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>Redeem Code</Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11 }}>Activate your network status</Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', gap: 12 }}>
                                    <TextInput
                                        style={{
                                            flex: 1, height: 56, backgroundColor: '#F3F4F6',
                                            borderRadius: 16, paddingHorizontal: 16, color: '#111',
                                            fontFamily: 'SpaceGrotesk-Bold', fontSize: 14,
                                        }}
                                        placeholder="Enter Referral Intel"
                                        placeholderTextColor="#9CA3AF"
                                        value={referralCode}
                                        onChangeText={setReferralCode}
                                        autoCapitalize="characters"
                                    />
                                    <TouchableOpacity
                                        onPress={handleActivate}
                                        disabled={activateMutation.isPending}
                                        style={{
                                            backgroundColor: '#111', paddingHorizontal: 24,
                                            borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                                            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 2
                                        }}
                                    >
                                        {activateMutation.isPending ? (
                                            <ActivityIndicator size="small" color="#fff" />
                                        ) : (
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 14 }}>Claim</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* My Referral Code Card */}
                    <View style={{ marginBottom: 32 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12 }}>Invite Intelligence</Text>
                        <TouchableOpacity
                            activeOpacity={0.9}
                            onPress={handleCopy}
                            style={{
                                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                                backgroundColor: '#fff', padding: 24, borderRadius: 24,
                                shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text selectable style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24, letterSpacing: 1 }}>{profile?.referral_code || '---'}</Text>
                                {copied && (
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 11, marginTop: 4 }}>
                                        COPIED
                                    </Text>
                                )}
                            </View>
                            <View style={{ flexDirection: 'row', gap: 16 }}>
                                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                    {copied ? <CheckCircle2 size={22} color="#FF5733" /> : <Copy size={20} color="#111" />}
                                </View>
                                <TouchableOpacity
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        handleShare();
                                    }}
                                    style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    <Share2 size={20} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Stats Grid */}
                    <View style={{ flexDirection: 'row', gap: 12, marginBottom: 32 }}>
                        <View style={{ 
                            flex: 1, backgroundColor: '#fff', padding: 24, borderRadius: 24,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5
                        }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                    <Users size={14} color="#111" />
                                </View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>Total Invites</Text>
                            </View>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 36 }}>{stats?.totalInvites || 0}</Text>
                        </View>
                    </View>

                    {/* Referral List Consolidated */}
                    <View style={{ marginBottom: 32 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>Network Log</Text>
                            {stats?.referrals && stats.referrals.length > 0 && (
                                <View style={{ backgroundColor: '#111', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 10 }}>{stats.referrals.length} Units</Text>
                                </View>
                            )}
                        </View>

                        <View style={{ 
                            backgroundColor: '#fff', 
                            borderRadius: 24, overflow: 'hidden',
                            shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5
                        }}>
                            {stats?.referrals && stats.referrals.length > 0 ? (
                                stats.referrals.map((item: any, idx: number) => {
                                    const joinedDate = new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                                    const avatar = item.referred?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${item.referred?.name}`;
                                    const isLast = idx === stats.referrals.length - 1;

                                    return (
                                        <View key={item.id} style={{
                                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                            padding: 16, backgroundColor: '#fff',
                                            borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#F3F4F6'
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                                                <Image
                                                    source={{ uri: avatar }}
                                                    style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#F3F4F6' }}
                                                />
                                                <View>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 15 }}>{item.referred?.name || 'Anon User'}</Text>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10 }}>Linked on {joinedDate}</Text>
                                                </View>
                                            </View>
                                            <View style={{
                                                paddingHorizontal: 12, paddingVertical: 6,
                                                backgroundColor: item.status === 'rewarded' ? '#ecfdf5' : '#F3F4F6',
                                                borderRadius: 12
                                            }}>
                                                <Text style={{
                                                    fontFamily: 'SpaceGrotesk-Bold', fontSize: 10,
                                                    color: item.status === 'rewarded' ? '#10b981' : '#6B7280',
                                                    textTransform: 'capitalize'
                                                }}>
                                                    {item.status}
                                                </Text>
                                            </View>
                                        </View>
                                    );
                                })
                            ) : (
                                <View style={{
                                    alignItems: 'center', justifyContent: 'center', paddingVertical: 64,
                                }}>
                                    <Users size={32} color="#ddd" style={{ marginBottom: 16 }} />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 10, textTransform: 'uppercase' }}>NETWORK_VACANT_EXPAND_REACH</Text>
                                </View>
                            )}
                        </View>
                    </View>

                </ScrollView>
            </SafeAreaView>

            {/* How it Works Modal */}
            <Modal
                visible={showHowItWorks}
                transparent
                animationType="none"
                onRequestClose={() => setShowHowItWorks(false)}
            >
                <Pressable
                    onPress={() => setShowHowItWorks(false)}
                    style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', alignItems: 'center', justifyContent: 'center', padding: 24 }}
                >
                    <Pressable
                        onPress={(e) => e.stopPropagation()}
                        style={{ width: '100%', backgroundColor: '#fff', borderRadius: 32, padding: 32, shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.2, shadowRadius: 40, elevation: 15 }}
                    >
                        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                            <Info size={28} color="#111" />
                        </View>

                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 26, marginBottom: 8 }}>Network Protocols</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, marginBottom: 32, lineHeight: 22 }}>Expand your reach, grow the grid and earn rewards.</Text>

                        <View style={{ gap: 24 }}>
                            {[
                                { step: '01', title: 'Invite Peers', desc: 'Distribute your unique invite link across your personal networks.' },
                                { step: '02', title: 'Grid Enrollment', desc: 'Peers must link their profiles using your specific identifier.' }
                            ].map((item) => (
                                <View key={item.step} style={{ flexDirection: 'row', gap: 20 }}>
                                    <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>{item.step}</Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 16 }}>{item.title}</Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 13, marginTop: 4, lineHeight: 18 }}>{item.desc}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        <TouchableOpacity
                            onPress={() => setShowHowItWorks(false)}
                            style={{
                                marginTop: 40, backgroundColor: '#111', paddingVertical: 18,
                                borderRadius: 30, alignItems: 'center', justifyContent: 'center',
                                shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8
                            }}
                        >
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 16 }}>Acknowledge</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}
