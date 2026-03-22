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
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="dark" />
                <ActivityIndicator size="large" color="#FF5733" />
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', marginTop: 16, textTransform: 'uppercase' }}>SYNCING_REWARDS</Text>
            </View>
        );
    }

    if (isError || (!user && !authLoading)) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                <StatusBar style="dark" />
                <Gift size={48} color="#FF5733" style={{ opacity: 0.3, marginBottom: 20 }} />
                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, textAlign: 'center', textTransform: 'uppercase' }}>
                    {isError ? 'COMM_LINK_ERROR' : 'AUTH_REQUIRED'}
                </Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 13, textAlign: 'center', marginTop: 12, textTransform: 'uppercase' }}>
                    {isError ? 'Failed to synchronize referral metadata. Check connection.' : 'You must be authenticated to access the network.'}
                </Text>
                <TouchableOpacity
                    onPress={isError ? handleRetry : () => router.push('/(tabs)/hub')}
                    style={{ 
                        marginTop: 32, backgroundColor: '#000', 
                        paddingHorizontal: 32, paddingVertical: 16, 
                        borderRadius: 0, borderWidth: 1, borderColor: '#000' 
                    }}
                >
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', textTransform: 'uppercase' }}>{isError ? 'RETRY_SYNC' : 'RETURN_TO_HUB'}</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Header */}
                <View style={{ 
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
                    paddingHorizontal: 20, paddingVertical: 18,
                    borderBottomWidth: 1, borderBottomColor: '#000'
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 28, textTransform: 'uppercase', fontStyle: 'italic' }}>REFERRALS</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => setShowHowItWorks(true)}
                        style={{ 
                            width: 44, height: 44, borderRadius: 0, 
                            backgroundColor: '#fff', borderWidth: 1, borderColor: '#000',
                            alignItems: 'center', justifyContent: 'center' 
                        }}
                    >
                        <Info size={20} color="#000" />
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>

                    {/* Activation Section (One-time) */}
                    {!profile?.referral_activated && (
                        <View style={{ marginBottom: 32, marginTop: 20 }}>
                            <View style={{
                                padding: 24, borderRadius: 0, borderWidth: 1,
                                borderColor: '#000', backgroundColor: '#fff',
                            }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                                    <View style={{ width: 40, height: 40, borderRadius: 0, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                                        <Gift size={20} color="#fff" />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16, textTransform: 'uppercase' }}>REDEEM_CODE</Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase' }}>Activate your network status</Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <TextInput
                                        style={{
                                            flex: 1, height: 56, backgroundColor: '#fff',
                                            borderRadius: 0, paddingHorizontal: 16, color: '#000',
                                            fontFamily: 'SpaceGrotesk-Bold', fontSize: 18,
                                            borderWidth: 1, borderColor: '#000'
                                        }}
                                        placeholder="ENTER_REFERRAL_INTEL"
                                        placeholderTextColor="#ccc"
                                        value={referralCode}
                                        onChangeText={setReferralCode}
                                        autoCapitalize="characters"
                                    />
                                    <TouchableOpacity
                                        onPress={handleActivate}
                                        disabled={activateMutation.isPending}
                                        style={{
                                            backgroundColor: '#000', paddingHorizontal: 24,
                                            borderRadius: 0, alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        {activateMutation.isPending ? (
                                            <ActivityIndicator size="small" color="#fff" />
                                        ) : (
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 14, textTransform: 'uppercase' }}>CLAIM</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* My Referral Code Card */}
                    <View style={{ marginBottom: 32 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16 }}>YOUR_INVITE_INTEL</Text>
                        <TouchableOpacity
                            activeOpacity={0.9}
                            onPress={handleCopy}
                            style={{
                                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                                backgroundColor: '#fff', padding: 24, borderRadius: 0,
                                borderWidth: 1, borderColor: copied ? '#FF5733' : '#000',
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text selectable style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 32, letterSpacing: 2 }}>{profile?.referral_code || '---'}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: copied ? '#FF5733' : '#888', fontSize: 11, marginTop: 8, textTransform: 'uppercase' }}>
                                    {copied ? 'INTEL_COPIED' : 'TAP_TO_COPY_AND_BROADCAST'}
                                </Text>
                            </View>
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <View style={{ width: 50, height: 50, borderRadius: 0, backgroundColor: '#fff', borderWidth: 1, borderColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                                    {copied ? <CheckCircle2 size={24} color="#FF5733" /> : <Copy size={24} color="#000" />}
                                </View>
                                <TouchableOpacity
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        handleShare();
                                    }}
                                    style={{ width: 50, height: 50, borderRadius: 0, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    <Share2 size={24} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Stats Grid */}
                    <View style={{ flexDirection: 'row', gap: 12, marginBottom: 32 }}>
                        <View style={{ flex: 1, backgroundColor: '#fff', padding: 20, borderRadius: 0, borderWidth: 1, borderColor: '#000' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <Users size={16} color="#000" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase' }}>TOTAL_INVITES</Text>
                            </View>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 32 }}>{stats?.totalInvites || 0}</Text>
                        </View>
                    </View>

                    {/* Referral List Consolidated */}
                    <View style={{ marginBottom: 32 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 18, textTransform: 'uppercase', fontStyle: 'italic' }}>NETWORK_LOG</Text>
                            {stats?.referrals && stats.referrals.length > 0 && (
                                <View style={{ backgroundColor: '#000', paddingHorizontal: 8, paddingVertical: 2 }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 10 }}>{stats.referrals.length} UNITS</Text>
                                </View>
                            )}
                        </View>

                        <View style={{ 
                            backgroundColor: '#fff', borderWidth: 1, borderColor: '#000', 
                            borderRadius: 0, overflow: 'hidden' 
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
                                            borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#eee'
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                                                <Image
                                                    source={{ uri: avatar }}
                                                    style={{ width: 44, height: 44, borderRadius: 0, borderWidth: 1, borderColor: '#000' }}
                                                />
                                                <View>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 14, textTransform: 'uppercase' }}>{item.referred?.name || 'GENERIC_USER'}</Text>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10 }}>LINKED_{joinedDate.toUpperCase()}</Text>
                                                </View>
                                            </View>
                                            <View style={{
                                                paddingHorizontal: 8, paddingVertical: 4,
                                                backgroundColor: item.status === 'rewarded' ? '#FF5733' : '#f5f5f5',
                                                borderWidth: 1, borderColor: '#000'
                                            }}>
                                                <Text style={{
                                                    fontFamily: 'SpaceGrotesk-Bold', fontSize: 9,
                                                    color: item.status === 'rewarded' ? '#fff' : '#000',
                                                    textTransform: 'uppercase'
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
                        style={{ width: '100%', backgroundColor: '#fff', borderRadius: 0, padding: 32, borderWidth: 1, borderColor: '#000' }}
                    >
                        <View style={{ width: 48, height: 48, borderRadius: 0, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                            <Info size={24} color="#fff" />
                        </View>

                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 26, marginBottom: 8, textTransform: 'uppercase', fontStyle: 'italic' }}>NETWORK_PROTOCOLS</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, marginBottom: 32, textTransform: 'uppercase' }}>Expand your reach, grow the grid.</Text>

                        <View style={{ gap: 24 }}>
                            {[
                                { step: '01', title: 'INVITE_PEERS', desc: 'Distribute your unique invite intel across peer-to-peer networks.' },
                                { step: '02', title: 'GRID_ENROLLMENT', desc: 'Peers must authenticate and link using your specific identifier.' },
                                { step: '03', title: 'REWARD_VERIFICATION', desc: 'Secure rewards when linked peers complete their initial grid tasks.' }
                            ].map((item) => (
                                <View key={item.step} style={{ flexDirection: 'row', gap: 16 }}>
                                    <View style={{ width: 36, height: 36, borderRadius: 0, backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16 }}>{item.step}</Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 15, textTransform: 'uppercase' }}>{item.title}</Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 12, marginTop: 4, textTransform: 'uppercase' }}>{item.desc}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        <TouchableOpacity
                            onPress={() => setShowHowItWorks(false)}
                            style={{
                                marginTop: 40, backgroundColor: '#000', paddingVertical: 18,
                                borderRadius: 0, alignItems: 'center', justifyContent: 'center',
                                borderWidth: 1, borderColor: '#000'
                            }}
                        >
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 16, textTransform: 'uppercase' }}>ACKNOWLEDGE</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}
