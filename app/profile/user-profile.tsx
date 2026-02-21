import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Calendar, CheckCircle2, Gift, Layers, Share2, Shield, Sparkles, Star, User } from 'lucide-react-native';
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
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="light" />
                <ActivityIndicator size="large" color="#C1FF72" />
            </View>
        );
    }

    if (!profile) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                <StatusBar style="light" />
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', fontSize: 16 }}>Profile not found</Text>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
                    <Text style={{ fontFamily: 'Outfit-Medium', color: '#C1FF72', fontSize: 14 }}>Go Back</Text>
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
            const auraText = profile.aura != null ? ` • ⚡ ${profile.aura} Aura` : '';
            const shareTitle = `${profile.name} on Yaar${auraText}`;
            const message = Platform.select({
                ios: `${shareTitle}\n\nView Profile: ${webUrl}\nApp Link: ${appUrl}`,
                android: `${shareTitle}\n\nCheck out this profile on Yaar!\n\n${webUrl}\nApp Link: ${appUrl}\n\nJoin the local gig economy on Yaar! 🚀`,
                default: `${shareTitle}\n\n${webUrl}`,
            });
            await Share.share({ message: message || '', url: webUrl, title: shareTitle });
        } catch { }
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <View style={{ height: 3, backgroundColor: '#C1FF72', opacity: 0.5 }} />

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <ArrowLeft size={20} color="#fff" />
                            <Text style={{ fontFamily: 'Outfit-Medium', color: '#888', fontSize: 13 }}>Back</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleShare} style={{ padding: 8 }}>
                            <Share2 size={18} color="#888" />
                        </TouchableOpacity>
                    </View>

                    {/* Referral Entry Point (Own Profile Only) */}
                    {user?.id === effectiveId && (
                        <TouchableOpacity
                            onPress={() => router.push('/referrals' as any)}
                            style={{ marginHorizontal: 20, marginBottom: 20 }}
                        >
                            <LinearGradient
                                colors={['rgba(193,255,114,0.15)', 'rgba(193,255,114,0.05)']}
                                style={{
                                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                    padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(193,255,114,0.2)'
                                }}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                    <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#C1FF72', alignItems: 'center', justifyContent: 'center' }}>
                                        <Gift size={20} color="#000" />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'Outfit-Bold', color: '#fff', fontSize: 14 }}>Invite & Earn Aura</Text>
                                        <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(193,255,114,0.7)', fontSize: 11 }}>Invite friends to get Reputation & Aura</Text>
                                    </View>
                                </View>
                                <Sparkles size={16} color="#C1FF72" />
                            </LinearGradient>
                        </TouchableOpacity>
                    )}

                    {/* Avatar + Name */}
                    <View style={{ alignItems: 'center', paddingTop: 20, paddingBottom: 30 }}>
                        <View style={{
                            width: 96, height: 96, borderRadius: 32,
                            backgroundColor: 'rgba(193,255,114,0.08)', borderWidth: 2, borderColor: 'rgba(193,255,114,0.2)',
                            alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 16,
                        }}>
                            <Image
                                source={{ uri: avatar }}
                                style={{ width: 88, height: 88, borderRadius: 28 }}
                                contentFit="cover"
                                transition={500}
                            />
                        </View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 24, textAlign: 'center' }}>{profile.name}</Text>

                        {/* Aura + Reputation inline */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 }}>
                            {profile.aura != null && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                    <Sparkles size={14} color="#FBBF24" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FBBF24', fontSize: 14 }}>{profile.aura}</Text>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>Aura</Text>
                                </View>
                            )}
                            {avgRating && avgRating.count > 0 ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                    <Star size={14} color="#FBBF24" fill="#FBBF24" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FBBF24', fontSize: 14 }}>{avgRating.average}</Text>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>· {avgRating.count} ratings</Text>
                                </View>
                            ) : profile.reputation != null && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                    <Star size={14} color="#C1FF72" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#C1FF72', fontSize: 14 }}>{profile.reputation}</Text>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>Rep</Text>
                                </View>
                            )}
                        </View>

                        {/* Bio */}
                        {profile.bio && (
                            <Text style={{
                                fontFamily: 'Outfit-Regular', color: '#ccc', fontSize: 13, textAlign: 'center',
                                marginTop: 12, paddingHorizontal: 30, lineHeight: 20, maxWidth: 300
                            }}>
                                {profile.bio}
                            </Text>
                        )}
                    </View>

                    {/* Drop Stats */}
                    <View style={{ flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 10 }}>
                        <View style={{
                            flex: 1, backgroundColor: '#0D0D0D', borderRadius: 14, padding: 16,
                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', alignItems: 'center',
                        }}>
                            <Layers size={20} color="#A78BFA" style={{ marginBottom: 6 }} />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 22 }}>
                                {dropStats?.totalPosted ?? '—'}
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#666', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 2 }}>
                                Drops Posted
                            </Text>
                        </View>
                        <View style={{
                            flex: 1, backgroundColor: '#0D0D0D', borderRadius: 14, padding: 16,
                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', alignItems: 'center',
                        }}>
                            <CheckCircle2 size={20} color="#22c55e" style={{ marginBottom: 6 }} />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 22 }}>
                                {dropStats?.totalCompleted ?? '—'}
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#666', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 2 }}>
                                Completed
                            </Text>
                        </View>
                    </View>

                    {/* Info Cards */}
                    <View style={{ paddingHorizontal: 20, gap: 10 }}>
                        {/* Gender */}
                        {profile.gender && (
                            <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: 12,
                                backgroundColor: '#0D0D0D', borderRadius: 14, padding: 16,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                            }}>
                                <Shield size={18} color="rgba(255,255,255,0.3)" />
                                <View>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>Gender</Text>
                                    <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 14, marginTop: 2, textTransform: 'capitalize' }}>{profile.gender}</Text>
                                </View>
                            </View>
                        )}

                        {/* Available For */}
                        {profile.available_for && profile.available_for.length > 0 && (
                            <View style={{
                                backgroundColor: '#0D0D0D', borderRadius: 14, padding: 16,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                            }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Available For</Text>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                                    {profile.available_for.map(tag => (
                                        <View key={tag} style={{
                                            paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
                                            backgroundColor: 'rgba(193,255,114,0.06)', borderWidth: 1, borderColor: 'rgba(193,255,114,0.12)',
                                        }}>
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(193,255,114,0.7)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>{tag}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        {/* Member Since */}
                        {joinDate && (
                            <View style={{
                                flexDirection: 'row', alignItems: 'center', gap: 12,
                                backgroundColor: '#0D0D0D', borderRadius: 14, padding: 16,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                            }}>
                                <Calendar size={18} color="rgba(255,255,255,0.3)" />
                                <View>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>Member Since</Text>
                                    <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 14, marginTop: 2 }}>{joinDate}</Text>
                                </View>
                            </View>
                        )}

                        {/* Reviews Section */}
                        {ratings.length > 0 && (
                            <View style={{ marginTop: 20, marginBottom: 10 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 18, marginBottom: 16 }}>
                                    Reviews ({ratings.length})
                                </Text>
                                <View style={{ gap: 12 }}>
                                    {ratings.map((r: any) => (
                                        <View key={r.id} style={{
                                            backgroundColor: '#0D0D0D', borderRadius: 14, padding: 16,
                                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                                    <View style={{
                                                        width: 32, height: 32, borderRadius: 12,
                                                        backgroundColor: 'rgba(255,255,255,0.05)',
                                                        alignItems: 'center', justifyContent: 'center'
                                                    }}>
                                                        <User size={16} color="#666" />
                                                    </View>
                                                    <View>
                                                        <Text style={{ fontFamily: 'Outfit-Bold', color: '#888', fontSize: 13 }}>
                                                            Anonymous
                                                        </Text>
                                                        <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#444', fontSize: 10 }}>
                                                            {new Date(r.created_at).toLocaleDateString()}
                                                        </Text>
                                                    </View>
                                                </View>
                                                <View style={{ flexDirection: 'row', gap: 2 }}>
                                                    {[1, 2, 3, 4, 5].map(i => (
                                                        <Star
                                                            key={i}
                                                            size={12}
                                                            color={i <= r.rating ? '#FBBF24' : 'rgba(255,255,255,0.05)'}
                                                            fill={i <= r.rating ? '#FBBF24' : 'transparent'}
                                                        />
                                                    ))}
                                                </View>
                                            </View>
                                            {r.comment && (
                                                <Text style={{ fontFamily: 'Outfit-Regular', color: '#ddd', fontSize: 13, lineHeight: 20 }}>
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
