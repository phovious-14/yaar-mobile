import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Bell, Crown, Flame, MapPin, Star, TrendingUp, Zap } from 'lucide-react-native';
import React, { useState } from 'react';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function SubscribeScreen() {
    const router = useRouter();
    const [role, setRole] = useState<'seeker' | 'host'>('seeker');

    const isSeeker = role === 'seeker';
    const activeColor = isSeeker ? '#b91c1c' : '#22c55e'; // Red for Seeker (Hustler), Green for Host (Mogul) - or maybe flip? 
    // Let's go with: Seeker = "The Hustler" (Energetic Orange/Red), Host = "The Mogul" (Wealthy Green/Gold)

    // Actually, let's use Purple/Blue for Hustler (Tech/Fast) and Gold/Green for Mogul.
    // Let's stick to the brand colors but amped up.
    // Seeker: #8b5cf6 (Violet)
    // Host: #fbbf24 (Amber)

    const theme = {
        seeker: {
            title: "THE HUSTLER",
            color: '#8b5cf6',
            gradient: ['#4c1d95', '#8b5cf6'],
            price: 169,
            perks: [
                { icon: Zap, label: "Aura Multiplier (1.5x)", desc: "Level up your rep faster than everyone else." },
                { icon: MapPin, label: "Radar Boost (+10km)", desc: "See drops others can't. More gigs = more cash." },
                { icon: TrendingUp, label: "Priority Bidding", desc: "Your application stays at the top of the stack." },
                { icon: Bell, label: "Instant Alerts", desc: "Custom push notifications for high-value drops (>₹500)." },
                { icon: Flame, label: "Rush Applications", desc: "Highlight your application with a special border." },
            ]
        },
        host: {
            title: "THE MOGUL",
            color: '#f59e0b',
            gradient: ['#78350f', '#f59e0b'],
            price: 69,
            perks: [
                { icon: Crown, label: "Empire Expansion (+10km)", desc: "Reach workers from way further out." },
                { icon: Star, label: "Top Tier Drops", desc: "Attract the highest rated 5-star workers only." },
                { icon: Zap, label: "Instant Fulfillment", desc: "Your drops get pushed to 'Urgent' feeds automatically." },
            ]
        }
    };

    const activeTheme = isSeeker ? theme.seeker : theme.host;

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />

            {/* Background Texture/Gradient */}
            <LinearGradient
                colors={activeTheme.gradient as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '60%', opacity: 0.2 }}
            />

            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>

                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12 }}>
                            <ArrowLeft size={20} color="#fff" />
                        </TouchableOpacity>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginRight: 40, gap: 8 }}>
                            <Image
                                source={require('../../assets/images/logo-icon.png')}
                                style={{ width: 24, height: 24, borderRadius: 6 }}
                            />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 14, letterSpacing: 2 }}>YAAR PRO</Text>
                        </View>
                    </View>

                    {/* Role Toggles */}
                    <View style={{ flexDirection: 'row', marginHorizontal: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4, marginBottom: 20 }}>
                        <TouchableOpacity
                            onPress={() => setRole('seeker')}
                            style={{
                                flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8,
                                backgroundColor: isSeeker ? 'rgba(139, 92, 246, 0.2)' : 'transparent',
                                borderWidth: 1, borderColor: isSeeker ? theme.seeker.color : 'transparent'
                            }}
                        >
                            <Text style={{ fontFamily: 'Syne-Bold', color: isSeeker ? '#fff' : '#666', fontSize: 12 }}>HUSTLER</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setRole('host')}
                            style={{
                                flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8,
                                backgroundColor: !isSeeker ? 'rgba(245, 158, 11, 0.2)' : 'transparent',
                                borderWidth: 1, borderColor: !isSeeker ? theme.host.color : 'transparent'
                            }}
                        >
                            <Text style={{ fontFamily: 'Syne-Bold', color: !isSeeker ? '#fff' : '#666', fontSize: 12 }}>MOGUL</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Hero Text */}
                    <View style={{ alignItems: 'center', marginBottom: 24 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: activeTheme.color, fontSize: 12, letterSpacing: 2, marginBottom: 4, textTransform: 'uppercase' }}>
                            Unlock Your Potential
                        </Text>
                    </View>

                    {/* Perks List */}
                    <View style={{ paddingHorizontal: 20, gap: 10, marginBottom: 24 }}>
                        {activeTheme.perks.map((perk, index) => (
                            <View key={index} style={{
                                flexDirection: 'row', alignItems: 'center', gap: 12,
                                backgroundColor: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 16,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)'
                            }}>
                                <View style={{
                                    width: 36, height: 36, borderRadius: 10,
                                    backgroundColor: `${activeTheme.color}20`, alignItems: 'center', justifyContent: 'center'
                                }}>
                                    <perk.icon size={18} color={activeTheme.color} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 14, marginBottom: 2 }}>
                                        {perk.label}
                                    </Text>
                                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', fontSize: 11, lineHeight: 14 }}>
                                        {perk.desc}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>

                    {/* Pricing */}
                    <View style={{ alignItems: 'center', marginBottom: 20 }}>
                        <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', fontSize: 12, marginBottom: 4 }}>
                            One Price. Full Access.
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 24 }}>{activeTheme.price}</Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#666', fontSize: 14, marginBottom: 4 }}>/ week</Text>
                        </View>
                    </View>

                </ScrollView>
            </SafeAreaView>

            {/* Floating Action Button */}
            <View style={{ position: 'absolute', bottom: 24, left: 20, right: 20 }}>
                <TouchableOpacity
                    activeOpacity={0.9}
                    style={{
                        backgroundColor: activeTheme.color, paddingVertical: 16, borderRadius: 20,
                        alignItems: 'center', shadowColor: activeTheme.color, shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.3, shadowRadius: 16, elevation: 12
                    }}
                >
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16, letterSpacing: 1 }}>
                        GET YAAR PRO
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
