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
            const message = `Join me on Yaar and get 10 Aura instantly! 🚀\n\nUse my referral code: ${profile.referral_code}\n\nJoin here: ${shareUrl}`;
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
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="light" />
                <ActivityIndicator size="large" color="#C1FF72" />
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', marginTop: 16 }}>Loading your rewards...</Text>
            </View>
        );
    }

    if (isError || (!user && !authLoading)) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                <StatusBar style="light" />
                <Gift size={48} color="#C1FF72" style={{ opacity: 0.3, marginBottom: 20 }} />
                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18, textAlign: 'center' }}>
                    {isError ? 'Oops! Something went wrong' : 'Please Sign In'}
                </Text>
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', fontSize: 14, textAlign: 'center', marginTop: 10 }}>
                    {isError ? 'We couldn\'t load your referral details. Please check your connection.' : 'You need to be logged in to access referrals.'}
                </Text>
                <TouchableOpacity
                    onPress={isError ? handleRetry : () => router.push('/(tabs)/hub')}
                    style={{ marginTop: 24, backgroundColor: '#C1FF72', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}
                >
                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#000' }}>{isError ? 'Retry' : 'Go Back'}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Header */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {/* Hidden back button as it is now a tab */}
                        <View style={{ width: 8 }} />
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 24 }}>Referrals</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => setShowHowItWorks(true)}
                        style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <Info size={20} color="#C1FF72" />
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>

                    {/* Activation Section (One-time) */}
                    {!profile?.referral_activated && (
                        <View style={{ marginBottom: 24 }}>
                            <LinearGradient
                                colors={['#1a1a1a', '#0a0a0a']}
                                style={{
                                    padding: 24, borderRadius: 24, borderWidth: 1,
                                    borderColor: 'rgba(193,255,114,0.2)',
                                    shadowColor: '#C1FF72', shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.1, shadowRadius: 10
                                }}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                                    <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(193,255,114,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                                        <Gift size={20} color="#C1FF72" />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'Outfit-Bold', color: '#fff', fontSize: 16 }}>Got a Referral Code?</Text>
                                        <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', fontSize: 13 }}>Claim your 10 Aura welcome gift!</Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <TextInput
                                        style={{
                                            flex: 1, height: 50, backgroundColor: 'rgba(255,255,255,0.05)',
                                            borderRadius: 12, paddingHorizontal: 16, color: '#fff',
                                            fontFamily: 'SpaceGrotesk-Bold', fontSize: 16,
                                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)'
                                        }}
                                        placeholder="Enter Code or Link"
                                        placeholderTextColor="#444"
                                        value={referralCode}
                                        onChangeText={setReferralCode}
                                        autoCapitalize="characters"
                                    />
                                    <TouchableOpacity
                                        onPress={handleActivate}
                                        disabled={activateMutation.isPending}
                                        style={{
                                            backgroundColor: '#C1FF72', paddingHorizontal: 20,
                                            borderRadius: 12, alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        {activateMutation.isPending ? (
                                            <ActivityIndicator size="small" color="#000" />
                                        ) : (
                                            <Text style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 15 }}>Claim</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </LinearGradient>
                        </View>
                    )}

                    {/* My Referral Code Card */}
                    <View style={{ marginBottom: 24 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 4 }}>Your Referral Code</Text>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={handleCopy}
                            style={{
                                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                                backgroundColor: '#0D0D0D', padding: 20, borderRadius: 20,
                                borderWidth: 1, borderColor: copied ? '#C1FF72' : 'rgba(255,255,255,0.06)'
                            }}
                        >
                            <View>
                                <Text selectable style={{ fontFamily: 'Syne-Bold', color: '#C1FF72', fontSize: 24, letterSpacing: 2 }}>{profile?.referral_code || '---'}</Text>
                                <Text style={{ fontFamily: 'Outfit-Regular', color: copied ? '#C1FF72' : '#555', fontSize: 12, marginTop: 4 }}>
                                    {copied ? 'Copied to clipboard!' : 'Tap to copy / Share with friends'}
                                </Text>
                            </View>
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' }}>
                                    {copied ? <CheckCircle2 size={20} color="#C1FF72" /> : <Copy size={20} color="#888" />}
                                </View>
                                <TouchableOpacity
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        handleShare();
                                    }}
                                    style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#C1FF72', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    <Share2 size={20} color="#000" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Stats Grid */}
                    <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
                        <View style={{ flex: 1, backgroundColor: '#0D0D0D', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
                            <Users size={20} color="#6366f1" style={{ marginBottom: 10 }} />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 24 }}>{stats?.totalInvites || 0}</Text>
                            <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', fontSize: 11 }}>Friends Invited</Text>
                        </View>
                        <View style={{ flex: 1, backgroundColor: '#0D0D0D', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
                            <Sparkles size={20} color="#FBBF24" style={{ marginBottom: 10 }} />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 24 }}>{stats?.totalAura || 0}</Text>
                            <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', fontSize: 11 }}>Aura Earned</Text>
                        </View>
                    </View>

                    {/* Referral List */}
                    <View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18 }}>Your Referrals</Text>
                            {stats?.referrals && stats.referrals.length > 0 && (
                                <Text style={{ fontFamily: 'Outfit-Medium', color: '#666', fontSize: 12 }}>{stats.referrals.length} total</Text>
                            )}
                        </View>

                        {stats?.referrals && stats.referrals.length > 0 ? (
                            <View style={{ gap: 12 }}>
                                {stats.referrals.map((item: any) => {
                                    const joinedDate = new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                                    const avatar = item.referred?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${item.referred?.name}`;

                                    return (
                                        <View key={item.id} style={{
                                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                            backgroundColor: '#0D0D0D', padding: 12, borderRadius: 16,
                                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)'
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                                <Image
                                                    source={{ uri: avatar }}
                                                    style={{ width: 44, height: 44, borderRadius: 14 }}
                                                />
                                                <View>
                                                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#fff', fontSize: 14 }}>{item.referred?.name || 'New Friend'}</Text>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#666', fontSize: 11 }}>Joined {joinedDate}</Text>
                                                </View>
                                            </View>
                                            <View style={{ alignItems: 'flex-end' }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                                    <Sparkles size={12} color="#FBBF24" />
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FBBF24', fontSize: 14 }}>+{item.aura_earned || 0}</Text>
                                                </View>
                                                <View style={{
                                                    marginTop: 4, paddingHorizontal: 6, paddingVertical: 2,
                                                    borderRadius: 4, backgroundColor: item.status === 'rewarded' ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.05)'
                                                }}>
                                                    <Text style={{
                                                        fontFamily: 'SpaceGrotesk-Bold', fontSize: 8,
                                                        color: item.status === 'rewarded' ? '#22c55e' : '#666',
                                                        textTransform: 'uppercase'
                                                    }}>
                                                        {item.status}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        ) : (
                            <View style={{
                                alignItems: 'center', justifyContent: 'center', paddingVertical: 40,
                                backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 24, borderStyle: 'dashed',
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
                            }}>
                                <Users size={32} color="rgba(255,255,255,0.1)" style={{ marginBottom: 12 }} />
                                <Text style={{ fontFamily: 'Outfit-Regular', color: '#444', fontSize: 14 }}>No referrals yet. Spread the word!</Text>
                            </View>
                        )}
                    </View>

                </ScrollView>
            </SafeAreaView>

            {/* How it Works Modal */}
            <Modal
                visible={showHowItWorks}
                transparent
                animationType="fade"
                onRequestClose={() => setShowHowItWorks(false)}
            >
                <Pressable
                    onPress={() => setShowHowItWorks(false)}
                    style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', padding: 24 }}
                >
                    <Pressable
                        onPress={(e) => e.stopPropagation()}
                        style={{ width: '100%', backgroundColor: '#111', borderRadius: 32, padding: 32, borderWidth: 1, borderColor: 'rgba(193,255,114,0.2)' }}
                    >
                        <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(193,255,114,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                            <Info size={24} color="#C1FF72" />
                        </View>

                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 24, marginBottom: 8 }}>Referral Benefits</Text>
                        <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', fontSize: 14, marginBottom: 32 }}>Invite your friends and grow together!</Text>

                        <View style={{ gap: 24 }}>
                            <View style={{ flexDirection: 'row', gap: 16 }}>
                                <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#C1FF72', fontSize: 16 }}>1</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#fff', fontSize: 15 }}>Invite Friends</Text>
                                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', fontSize: 13, marginTop: 4 }}>Share your unique code via WhatsApp or Social Media.</Text>
                                </View>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 16 }}>
                                <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#C1FF72', fontSize: 16 }}>2</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#fff', fontSize: 15 }}>Instant Signup Gift</Text>
                                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#C1FF72', fontSize: 13, marginTop: 4 }}>They get ⚡10 Aura welcome gift. You get ⚡5 Aura instantly!</Text>
                                </View>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 16 }}>
                                <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#C1FF72', fontSize: 16 }}>3</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#fff', fontSize: 15 }}>Milestone Bonus</Text>
                                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#C1FF72', fontSize: 13, marginTop: 4 }}>When they complete their 1st task: You get ⚡15 Aura & they get ⚡30 Aura!</Text>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={() => setShowHowItWorks(false)}
                            style={{
                                marginTop: 40, backgroundColor: '#fff', paddingVertical: 16,
                                borderRadius: 16, alignItems: 'center', justifyContent: 'center'
                            }}
                        >
                            <Text style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 16 }}>Got it!</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}
