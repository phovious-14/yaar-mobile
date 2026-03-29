import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Bell, Crown, Flame, MapPin, Star, TrendingUp, Zap } from 'lucide-react-native';
import React, { useState } from 'react';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PurchasesUI from 'react-native-purchases-ui';
import Purchases from 'react-native-purchases';
import { useAuth } from '../../components/providers/AuthProvider';
import { usePurchases } from '../../components/providers/PurchasesProvider';

const { width } = Dimensions.get('window');

export default function SubscribeScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { isPro, isLoading } = usePurchases();
    const [role, setRole] = useState<'seeker' | 'host'>('seeker');
    const isSeeker = role === 'seeker';

    const plans = {
        seeker: [
            {
                id: 'hustler',
                productId: 'prod192fd5d35d',
                offeringId: 'ofrng5a8aab4449',
                title: "HUSTLER",
                subtitle: "Basic Seeker Pro",
                color: '#a78bfa',
                gradient: ['#4c1d95', '#a78bfa'],
                price: 59,
                perks: [
                    { icon: MapPin, label: "Radar Boost (+5km)", desc: "See more nearby drops before others." },
                    { icon: Star, label: "Upgrade Missions", desc: "30 missions/month." },
                ]
            },
            {
                id: 'hustler_max',
                productId: 'prod19b0e9c123',
                offeringId: 'ofrngddbcbc5f6e',
                title: "HUSTLER MAX",
                subtitle: "Elite Seeker Pro",
                color: '#8b5cf6',
                gradient: ['#5b21b6', '#8b5cf6'],
                price: 129,
                perks: [
                    { icon: MapPin, label: "Max Radar (+10km)", desc: "See the highest paying drops across the city." },
                    { icon: TrendingUp, label: "Priority Bidding", desc: "Your application stays pinned at the top." },
                    { icon: Star, label: "Unlimited Missions", desc: "Bypass the free limit of 10 missions/month." },
                ]
            }
        ],
        host: [
            {
                id: 'mogul',
                productId: 'prod9b10a27c17',
                offeringId: 'ofrngada5d2f1b2',
                title: "MOGUL",
                subtitle: "Basic Host Pro",
                color: '#fbbf24',
                gradient: ['#92400e', '#fbbf24'],
                price: 59,
                perks: [
                    { icon: Crown, label: "Empire Expansion (+5km)", desc: "Reach workers slightly further out." },
                    { icon: Star, label: "Upgrade Mission Posts", desc: "30 missions/month." },
                ]
            },
            {
                id: 'mogul_max',
                productId: 'prod8eacc5536d',
                offeringId: 'ofrng5c706eb3f9',
                title: "MOGUL MAX",
                subtitle: "Elite Host Pro",
                color: '#f59e0b',
                gradient: ['#b45309', '#f59e0b'],
                price: 129,
                perks: [
                    { icon: Crown, label: "Global Empire (+10km)", desc: "Find the best workers across the entire city." },
                    { icon: Zap, label: "Priority Fulfillment", desc: "Stays pinned in urgent feeds until filled." },
                    { icon: Star, label: "Unlimited Mission Posts", desc: "Bypass the free limit of 10 missions/month." }
                ]
            }
        ]
    };

    const activePlans = isSeeker ? plans.seeker : plans.host;

    const handleGetPlan = async (plan: typeof plans.seeker[0]) => {
        if (Platform.OS === 'web') {
            Alert.alert("Coming Soon", "Mobile subscriptions are only available in the native app.");
            return;
        }
        try {
            // Get all available offerings
            const offerings = await Purchases.getOfferings();
            console.log("Available offerings:", Object.keys(offerings.all));
            
            const selectedOffering = offerings.all[plan.offeringId];

            if (selectedOffering) {
                // Present the Paywall for the specific offering (Hustler, Mogul, etc.)
                const result = await PurchasesUI.presentPaywall({
                    offering: selectedOffering
                });
                console.log("Paywall result:", result);
            } else {
                console.warn(`Offering ${plan.offeringId} not found, falling back to current.`);
                await PurchasesUI.presentPaywall();
            }
        } catch (error: any) {
            console.error("Paywall error:", error);
            Alert.alert("Error", "Could not load subscription plans. Please try again later.");
        }
    };

    const handleManageSubscription = async () => {
        try {
            // Present the RevenueCat Customer Center for subscription management
            await PurchasesUI.presentCustomerCenter();
        } catch (error) {
            console.error("Customer Center error:", error);
            Alert.alert("Error", "Could not open subscription management.");
        }
    };

    const renderPlanCard = (plan: typeof plans.seeker[0]) => (
        <View key={plan.id} style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderRadius: 24,
            borderWidth: 1,
            borderColor: `${plan.color}30`,
            overflow: 'hidden',
            marginBottom: 24
        }}>
            {/* Card Header Gradient */}
            <LinearGradient
                colors={plan.gradient as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                    padding: 24,
                    borderBottomWidth: 1,
                    borderBottomColor: 'rgba(255,255,255,0.05)',
                    alignItems: 'center'
                }}
            >
                <Text style={{ fontFamily: 'Outfit-Medium', color: 'rgba(255,255,255,0.8)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 }}>
                    {plan.subtitle}
                </Text>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 24, letterSpacing: 1, marginBottom: 12 }}>
                    {plan.title}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 36 }}>₹{plan.price}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 6 }}>/ Month</Text>
                </View>
            </LinearGradient>

            {/* Perks */}
            <View style={{ padding: 24, gap: 16 }}>
                {plan.perks.map((perk, index) => (
                    <View key={index} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
                        <View style={{
                            width: 32, height: 32, borderRadius: 10,
                            backgroundColor: `${plan.color}15`, alignItems: 'center', justifyContent: 'center', marginTop: 2
                        }}>
                            <perk.icon size={16} color={plan.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 13, marginBottom: 4 }}>
                                {perk.label}
                            </Text>
                            <Text style={{ fontFamily: 'Outfit-Regular', color: '#ddd', fontSize: 12, lineHeight: 16 }}>
                                {perk.desc}
                            </Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* Action Button */}
            <View style={{ padding: 24, paddingTop: 8 }}>
                <TouchableOpacity
                    onPress={() => handleGetPlan(plan)}
                    activeOpacity={0.9}
                    style={{
                        backgroundColor: plan.color,
                        paddingVertical: 16,
                        borderRadius: 16,
                        alignItems: 'center',
                        justifyContent: 'center',
                        shadowColor: plan.color,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.2,
                        shadowRadius: 8,
                        elevation: 6
                    }}
                >
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 14, letterSpacing: 1 }}>
                        GET {plan.title}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />

            {/* Background Texture/Gradient */}
            <LinearGradient
                colors={['#1a1a1a', '#000']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />

            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: 60, paddingHorizontal: 20 }}>
                    
                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginBottom: 10 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12 }}>
                            <ArrowLeft size={20} color="#fff" />
                        </TouchableOpacity>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginRight: 36, gap: 8 }}>
                            <Image
                                source={require('../../assets/images/logo-icon.png')}
                                style={{ width: 24, height: 24, borderRadius: 6 }}
                            />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 14, letterSpacing: 2 }}>YAAR PRO</Text>
                        </View>
                    </View>

                    {/* Role Toggles */}
                    <View style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4, marginBottom: 24 }}>
                        <TouchableOpacity
                            onPress={() => setRole('seeker')}
                            style={{
                                flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8,
                                backgroundColor: isSeeker ? 'rgba(139, 92, 246, 0.2)' : 'transparent',
                                borderWidth: 1, borderColor: isSeeker ? '#8b5cf6' : 'transparent'
                            }}
                        >
                            <Text style={{ fontFamily: 'Syne-Bold', color: isSeeker ? '#fff' : '#ddd', fontSize: 12 }}>FOR SEEKERS</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setRole('host')}
                            style={{
                                flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8,
                                backgroundColor: !isSeeker ? 'rgba(245, 158, 11, 0.2)' : 'transparent',
                                borderWidth: 1, borderColor: !isSeeker ? '#f59e0b' : 'transparent'
                            }}
                        >
                            <Text style={{ fontFamily: 'Syne-Bold', color: !isSeeker ? '#fff' : '#ddd', fontSize: 12 }}>FOR HOSTS</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Hero Text */}
                    <View style={{ alignItems: 'center', marginBottom: 32 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 12, letterSpacing: 3, marginBottom: 8, textTransform: 'uppercase' }}>
                            {isSeeker ? "Boost Your Earnings" : "Build Your Empire"}
                        </Text>
                        <Text style={{ fontFamily: 'Outfit-Regular', color: '#ddd', fontSize: 14, textAlign: 'center', paddingHorizontal: 20 }}>
                            Choose the plan that fits your strategy. Cancel anytime.
                        </Text>
                    </View>

            {/* Cards (Custom UI fallback or additional info) */}
            {activePlans.map(renderPlanCard)}

            {/* Manage Subscription Button (Visible if Pro) */}
            {isPro && (
                <TouchableOpacity
                    onPress={handleManageSubscription}
                    style={{
                        marginTop: 20,
                        paddingVertical: 16,
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.2)',
                        borderRadius: 16,
                        alignItems: 'center'
                    }}
                >
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 13 }}>MANAGE_SUBSCRIPTION</Text>
                </TouchableOpacity>
            )}

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
