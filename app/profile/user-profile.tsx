import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Calendar, Gift, Share2, Shield, Star, Zap } from 'lucide-react-native';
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
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="dark" />
                <ActivityIndicator size="large" color="#111" />
            </View>
        );
    }

    if (!profile) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
                <StatusBar style="dark" />
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24, textAlign: 'center' }}>Profile Not Found</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, textAlign: 'center', marginTop: 12 }}>
                    The user node you are looking for does not exist on the grid.
                </Text>
                <TouchableOpacity 
                    onPress={() => router.back()} 
                    style={{ marginTop: 32, paddingHorizontal: 32, paddingVertical: 16, backgroundColor: '#111', borderRadius: 28 }}
                >
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 14 }}>Go Back</Text>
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
        <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
            <StatusBar style="dark" />

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScrollView contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
                                <ArrowLeft size={20} color="#111" />
                            </View>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14 }}>Back</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleShare} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
                            <Share2 size={18} color="#111" />
                        </TouchableOpacity>
                    </View>

                    {/* Referral Card: Lifted Premium */}
                    {user?.id === effectiveId && (
                        <TouchableOpacity
                            onPress={() => router.push('/referrals' as any)}
                            style={{
                                marginHorizontal: 20, marginBottom: 32, padding: 24,
                                backgroundColor: '#111', borderRadius: 28,
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10
                            }}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                                    <Gift size={24} color="#FF5733" />
                                </View>
                                <View>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18 }}>Invite Network</Text>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>EARN REPUTATIONS & REWARDS</Text>
                                </View>
                            </View>
                            <ArrowLeft size={20} color="#fff" style={{ transform: [{ scaleX: -1 }] }} />
                        </TouchableOpacity>
                    )}

                    {/* Profile Hero */}
                    <View style={{ alignItems: 'center', paddingBottom: 32 }}>
                        <View style={{
                            width: 120, height: 120, borderRadius: 60,
                            backgroundColor: '#fff', padding: 4,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 5,
                            marginBottom: 20,
                        }}>
                            <Image
                                source={{ uri: avatar }}
                                style={{ width: '100%', height: '100%', borderRadius: 56 }}
                                contentFit="cover"
                                transition={500}
                            />
                        </View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 32, textAlign: 'center' }}>{profile.name}</Text>

                        {/* Reputation Tag */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
                            <View style={{ backgroundColor: '#F3F4F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#4B5563', fontSize: 12 }}>{profile.reputation || 0} Rep</Text>
                            </View>
                            {avgRating && avgRating.count > 0 && (
                                <View style={{ backgroundColor: '#FFF3F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 12 }}>{avgRating.average} ★</Text>
                                </View>
                            )}
                        </View>

                        {/* Bio */}
                        {profile.bio && (
                            <View style={{ paddingHorizontal: 40, marginTop: 24 }}>
                                <Text style={{
                                    fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, textAlign: 'center',
                                    lineHeight: 22, maxWidth: 300
                                }}>
                                    {profile.bio}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Drop Stats: Soft Grid */}
                    <View style={{ flexDirection: 'row', marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 24, padding: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3, marginBottom: 32 }}>
                        <View style={{ flex: 1, paddingVertical: 24, alignItems: 'center' }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 28 }}>
                                {dropStats?.totalPosted ?? '0'}
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                                Drops Posted
                            </Text>
                        </View>
                        <View style={{ width: 1, backgroundColor: '#F3F4F6', marginVertical: 20 }} />
                        <View style={{ flex: 1, paddingVertical: 24, alignItems: 'center' }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 28 }}>
                                {dropStats?.totalCompleted ?? '0'}
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                                Missions Done
                            </Text>
                        </View>
                    </View>

                    {/* Information Stack */}
                    <View style={{ paddingHorizontal: 20, gap: 12 }}>
                        {/* Expertise Block: Soft Pills */}
                        {profile.available_for && profile.available_for.length > 0 && (
                            <View style={{ marginBottom: 20 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Expertise Stack</Text>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                                    {profile.available_for.map((skill: string) => (
                                        <View key={skill} style={{ backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 }}>
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#4B5563', fontSize: 13 }}>{skill}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
                            {/* Gender */}
                            {profile.gender && (
                                <View style={{
                                    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12,
                                    backgroundColor: '#fff', borderRadius: 24, padding: 20,
                                    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3
                                }}>
                                    <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                        <Shield size={18} color="#111" />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 9, textTransform: 'uppercase' }}>Node Gender</Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14 }}>{profile.gender}</Text>
                                    </View>
                                </View>
                            )}

                            {/* Join Date */}
                            <View style={{
                                flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12,
                                backgroundColor: '#fff', borderRadius: 24, padding: 20,
                                shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3
                            }}>
                                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                    <Calendar size={18} color="#111" />
                                </View>
                                <View>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 9, textTransform: 'uppercase' }}>Active Since</Text>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14 }}>{joinDate}</Text>
                                </View>
                            </View>
                        </View>

                        {/* Reviews Section */}
                        {ratings.length > 0 && (
                            <View style={{ marginTop: 24 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 22, marginBottom: 20 }}>
                                    Rating Transactions ({ratings.length})
                                </Text>
                                <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5 }}>
                                    {ratings.map((r: any, idx: number) => {
                                        const isLast = idx === ratings.length - 1;
                                        return (
                                            <View key={r.id} style={{
                                                padding: 20, borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#F3F4F6'
                                            }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11 }}>{new Date(r.created_at).toLocaleDateString()}</Text>
                                                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: '#FFF3F0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 13 }}>{r.rating}</Text>
                                                        <Star size={12} color="#FF5733" fill="#FF5733" />
                                                    </View>
                                                </View>
                                                {r.comment && (
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, lineHeight: 20 }}>
                                                        "{r.comment}"
                                                    </Text>
                                                )}
                                            </View>
                                        );
                                    })}
                                </View>
                            </View>
                        )}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
