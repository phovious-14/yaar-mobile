import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Calendar, CheckCircle2, Gift, Layers, Share2, Shield, Star, User, Zap } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Platform, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { useProfile, useUserDropStats } from '../../hooks/use-profile';
import { useUserAverageRating, useUserRatings } from '../../hooks/use-ratings';

export default function UserProfileScreen() {
    const { id: paramId } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { user } = useAuth();
    const effectiveId = paramId || user?.id || '';
    const { data: profile, isLoading } = useProfile(effectiveId);
    const { data: dropStats } = useUserDropStats(effectiveId);
    const { data: avgRating } = useUserAverageRating(effectiveId);
    const { data: ratings = [] } = useUserRatings(effectiveId);

    if (isLoading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="dark" />
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    if (!profile) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="dark" />
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 16, textTransform: 'uppercase' }}>PROFILE_NOT_FOUND</Text>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 24, padding: 12, borderWidth: 1, borderColor: '#000' }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12 }}>RETRY_NODE</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const avatar = profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${profile.name}`;
    const joinDate = profile.created_at ? new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : null;

    const handleShare = async () => {
        try {
            const appUrl = Linking.createURL(`profile/user-profile?id=${effectiveId}`);
            const webUrl = `https://yaar.buzz/profile/${effectiveId}`;
            const shareTitle = `${profile.name} ON YAAR`;
            const message = Platform.select({
                ios: `${shareTitle}\n\nView Profile: ${webUrl}\nApp Link: ${appUrl}`,
                android: `${shareTitle}\n\nCheck out this profile on Yaar!\n\n${webUrl}\nApp Link: ${appUrl}\n\nJoin the local gig economy on Yaar! 🚀`,
                default: `${shareTitle}\n\n${webUrl}`,
            });
            await Share.share({ message: message || '', url: webUrl, title: shareTitle });
        } catch { }
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <View style={{ height: 4, backgroundColor: '#000' }} />

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScrollView contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <ArrowLeft size={20} color="#000" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>BACK_UI</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleShare} style={{ padding: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#000' }}>
                            <Share2 size={18} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {/* Referral Card: Flattened */}
                    {user?.id === effectiveId && (
                        <TouchableOpacity
                            onPress={() => router.push('/referrals' as any)}
                            style={{ 
                                marginHorizontal: 20, marginBottom: 24, padding: 20,
                                backgroundColor: '#FF5733', borderRadius: 0, borderWidth: 1, borderColor: '#000',
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
                            }}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                                <View style={{ width: 44, height: 44, borderRadius: 0, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                                    <Gift size={24} color="#fff" />
                                </View>
                                <View>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 18, textTransform: 'uppercase' }}>INVITE_NETWORK</Text>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10 }}>EARN_REPUTATION_NODES</Text>
                                </View>
                            </View>
                            <Zap size={20} color="#000" />
                        </TouchableOpacity>
                    )}

                    {/* Profile Hero */}
                    <View style={{ alignItems: 'center', paddingBottom: 32 }}>
                        <View style={{
                            width: 100, height: 100, borderRadius: 0,
                            backgroundColor: '#fff', borderWidth: 1, borderColor: '#000',
                            alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 16,
                        }}>
                             <Image
                                source={{ uri: avatar }}
                                style={{ width: 92, height: 92, borderRadius: 0 }}
                                contentFit="cover"
                                transition={500}
                            />
                        </View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 28, textAlign: 'center', textTransform: 'uppercase', fontStyle: 'italic' }}>{profile.name}</Text>

                        {/* Reputation Tag */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
                            <View style={{ backgroundColor: '#000', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 0 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 12 }}>{profile.reputation || 0} REP</Text>
                            </View>
                            {avgRating && avgRating.count > 0 && (
                                <View style={{ backgroundColor: '#FF5733', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 0, borderWidth: 1, borderColor: '#000' }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12 }}>{avgRating.average} ★</Text>
                                </View>
                            )}
                        </View>

                        {/* Bio */}
                        {profile.bio && (
                            <View style={{ paddingHorizontal: 30, marginTop: 20 }}>
                                <View style={{ height: 2, backgroundColor: '#eee', marginBottom: 12 }} />
                                <Text style={{
                                    fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 13, textAlign: 'center',
                                    lineHeight: 20, maxWidth: 300, textTransform: 'uppercase'
                                }}>
                                    {profile.bio}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Drop Stats: Flattened Grid */}
                    <View style={{ flexDirection: 'row', marginHorizontal: 20, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#000', marginBottom: 30 }}>
                        <View style={{ flex: 1, paddingVertical: 20, alignItems: 'center', borderRightWidth: 1, borderColor: '#000' }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 26 }}>
                                {dropStats?.totalPosted ?? '0'}
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                                DROPS_POSTED
                            </Text>
                        </View>
                        <View style={{ flex: 1, paddingVertical: 20, alignItems: 'center' }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 26 }}>
                                {dropStats?.totalCompleted ?? '0'}
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                                MISSIONS_DONE
                            </Text>
                        </View>
                    </View>

                    {/* Information Stack */}
                    <View style={{ paddingHorizontal: 20, gap: 12 }}>
                        {/* Expertise Block: Simplified */}
                        {profile.available_for && profile.available_for.length > 0 && (
                            <View style={{ paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#eee', marginBottom: 12 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>// EXPERTISE_STACK</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 13, textTransform: 'uppercase' }}>
                                    {profile.available_for.join(' / ')}
                                </Text>
                            </View>
                        )}

                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            {/* Gender */}
                            {profile.gender && (
                                <View style={{
                                    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12,
                                    backgroundColor: '#fff', borderRadius: 0, padding: 16,
                                    borderWidth: 1, borderColor: '#000',
                                }}>
                                    <Shield size={18} color="#000" />
                                    <View>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 8, textTransform: 'uppercase' }}>NODE_GENDER</Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, marginTop: 2, textTransform: 'uppercase' }}>{profile.gender}</Text>
                                    </View>
                                </View>
                            )}

                            {/* Join Date */}
                            <View style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12,
                                backgroundColor: '#fff', borderRadius: 0, padding: 16,
                                borderWidth: 1, borderColor: '#000',
                            }}>
                                <Calendar size={18} color="#000" />
                                <View>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 8, textTransform: 'uppercase' }}>NODE_ACTIVE_SINCE</Text>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, marginTop: 2, textTransform: 'uppercase' }}>{joinDate}</Text>
                                </View>
                            </View>
                        </View>

                        {/* Reviews Section */}
                        {ratings.length > 0 && (
                            <View style={{ marginTop: 24 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, marginBottom: 20, textTransform: 'uppercase', fontStyle: 'italic' }}>
                                    RATING_TRANSACTIONS ({ratings.length})
                                </Text>
                                <View>
                                    {ratings.map((r: any) => (
                                        <View key={r.id} style={{
                                            paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#eee'
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                                    <View>
                                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9 }}>{new Date(r.created_at).toLocaleDateString()}</Text>
                                                    </View>
                                                </View>
                                                <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 12 }}>{r.rating}</Text>
                                                    <Star size={12} color="#FF5733" fill="#FF5733" />
                                                </View>
                                            </View>
                                            {r.comment && (
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 12, lineHeight: 18, textTransform: 'uppercase' }}>
                                                    "{r.comment}"
                                                </Text>
                                            )}
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
