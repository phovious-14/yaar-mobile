import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Gift, MapPin, ShoppingBag, Utensils, Zap } from 'lucide-react-native';
import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { useProfile } from '../../hooks/use-profile';

const FOOD_COURTS = [
    { id: 1, name: 'Cyber Hub Social', location: 'DLF Cyber Hub, Gurgaon', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80', offer: '10% OFF with Aura' },
    { id: 2, name: 'Burger King', location: 'Sector 29, Gurgaon', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80', offer: 'Free Whopper for 500 Aura' },
    { id: 3, name: 'Haldiram\'s', location: 'Ambience Mall, Gurgaon', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80', offer: 'Redeem Aura for Chaat' },
    { id: 4, name: 'Starbucks', location: 'One Horizon Center', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80', offer: 'Coffee for 300 Aura' },
];

export default function AuraRedemptionScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { data: profile } = useProfile(user?.id);

    // 1.5 Aura = 1 RS
    const auraBalance = profile?.aura || 0;
    const inrValue = Math.floor(auraBalance / 1.5);

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
                            <ArrowLeft size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20 }}>Aura Redemption</Text>
                    </View>

                    {/* Balance Card */}
                    <View style={{ marginHorizontal: 20, marginBottom: 24, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#FFD700' }}>
                        <View style={{ backgroundColor: 'rgba(255,215,0,0.1)', padding: 24, alignItems: 'center' }}>
                            <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: 'rgba(255,215,0,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                <Zap size={32} color="#FFD700" fill="#FFD700" />
                            </View>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,215,0,0.8)', fontSize: 14, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>
                                Your Balance
                            </Text>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#FFD700', fontSize: 56, lineHeight: 60 }}>
                                {auraBalance}
                            </Text>
                            <View style={{ marginTop: 16, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#FFD700', borderRadius: 12 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 16 }}>
                                    ≈ ₹{inrValue}
                                </Text>
                            </View>
                            <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 12 }}>
                                Conversion Rate: 1.5 Aura = ₹1
                            </Text>
                        </View>
                    </View>

                    {/* Info Section */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
                        <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 16, marginBottom: 8, lineHeight: 24 }}>
                            Spend your Aura at these partners!
                        </Text>
                        <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', fontSize: 14 }}>
                            Show your QR code at the counter to redeem your Aura points for discounts and free meals.
                        </Text>
                    </View>

                    {/* Referral Banner */}
                    <TouchableOpacity
                        onPress={() => router.push('/referrals' as any)}
                        style={{ marginHorizontal: 20, marginBottom: 32 }}
                    >
                        <LinearGradient
                            colors={['rgba(193,255,114,0.15)', 'rgba(193,255,114,0.05)']}
                            style={{
                                padding: 20, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(193,255,114,0.2)',
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
                            }}
                        >
                            <View style={{ flex: 1, marginRight: 12 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#C1FF72', fontSize: 16 }}>Need more Aura?</Text>
                                <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', fontSize: 13, marginTop: 4 }}>
                                    Refer your friends and earn up to 75 Aura per referral!
                                </Text>
                            </View>
                            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#C1FF72', alignItems: 'center', justifyContent: 'center' }}>
                                <Gift size={24} color="#000" />
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Food Courts List */}
                    <View style={{ paddingHorizontal: 20 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#666', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>
                            Participating Outlets
                        </Text>

                        <View style={{ gap: 16 }}>
                            {FOOD_COURTS.map((place) => (
                                <TouchableOpacity
                                    key={place.id}
                                    activeOpacity={0.7}
                                    style={{
                                        backgroundColor: '#111', borderRadius: 16, overflow: 'hidden',
                                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)'
                                    }}
                                >
                                    <View style={{ height: 120 }}>
                                        <Image
                                            source={{ uri: place.image }}
                                            style={{ width: '100%', height: '100%' }}
                                        />
                                        <View style={{
                                            position: 'absolute', top: 12, right: 12,
                                            backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)',
                                            paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
                                            flexDirection: 'row', alignItems: 'center', gap: 4
                                        }}>
                                            <Utensils size={12} color="#FFD700" />
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FFD700', fontSize: 10 }}>FOOD</Text>
                                        </View>
                                    </View>

                                    <View style={{ padding: 16 }}>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18, marginBottom: 4 }}>{place.name}</Text>

                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 }}>
                                            <MapPin size={12} color="#666" />
                                            <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', fontSize: 13 }}>{place.location}</Text>
                                        </View>

                                        <View style={{
                                            flexDirection: 'row', alignItems: 'center', gap: 8,
                                            backgroundColor: 'rgba(255,215,0,0.1)', padding: 10, borderRadius: 8,
                                            borderWidth: 1, borderColor: 'rgba(255,215,0,0.2)'
                                        }}>
                                            <ShoppingBag size={14} color="#FFD700" />
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FFD700', fontSize: 12 }}>
                                                {place.offer}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
