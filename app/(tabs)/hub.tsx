import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Wallet } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HubLayoutEngine } from '../../components/hub/HubLayoutEngine';
import { useAuth } from '../../components/providers/AuthProvider';
import { useToast } from '../../components/providers/ToastProvider';
import { useMyApplications } from '../../hooks/use-applications';
import { useMyDrops, useShopLeads } from '../../hooks/use-drops';
import { useProfile } from '../../hooks/use-profile';
import { seedDrops } from '../../lib/api';
import Theme from '../../constants/Theme';

export default function HubScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, signInWithGoogle, signOut } = useAuth();
    const { showToast } = useToast();
    const { data: profile } = useProfile(user?.id);
    const isBusiness = profile?.account_type === 'business';

    const [hubRole, setHubRole] = useState<'host' | 'seeker' | 'shop'>('host');

    // ─── Dynamic Stats State ─────────────────
    const [hostStats, setHostStats] = useState({ posted: 0, earned: 0, escrow: 0 });
    const [seekerStats, setSeekerStats] = useState({ applied: 0, earned: 0, pending: 0 });

    // ─── Fetch data for preview ─────────────────
    const { data: myDrops = [], isLoading: dropsLoading } = useMyDrops(user?.id);
    const { data: myApplications = [], isLoading: appsLoading } = useMyApplications(user?.id);
    // Shop leads for business users - use their configured business coordinates if they have them
    // Otherwise fallback if they haven't explicitly set it.
    const hasBusinessConfig = isBusiness && profile?.business_lat && profile?.business_lng;
    
    const { data: shopLeadsData, isLoading: leadsLoading } = useShopLeads({
        catalog: profile?.catalog || profile?.available_for || [],
        location: hasBusinessConfig 
            ? { lat: profile!.business_lat!, lng: profile!.business_lng!, radiusKm: profile!.service_radius_km || 5 }
            : undefined // In a full implementation, you would fallback to current GPS
    }, isBusiness);

    const shopLeads = shopLeadsData?.pages.flatMap(p => p.data) || [];

    const onRefresh = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        queryClient.invalidateQueries({ queryKey: [hubRole === 'host' ? 'my-drops' : hubRole === 'shop' ? 'shop-leads' : 'my-applications'] });
    }, [hubRole, queryClient]);

    const handleRoleSwitch = (role: 'host' | 'seeker' | 'shop') => {
        setHubRole(role);
    };

    const handleSeed = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;
            const loc = await Location.getCurrentPositionAsync({});
            await seedDrops(loc.coords.latitude, loc.coords.longitude);
            await seedDrops(loc.coords.latitude, loc.coords.longitude);
            showToast({ message: 'Dummy drops added nearby!', type: 'success' });
        } catch (e) {
            console.error(e);
            showToast({ message: 'Failed to seed drops', type: 'error' });
        }
    };

    // ─── Pro Popup Logic ─────────────────
    const [showProPopup, setShowProPopup] = useState(false);

    React.useEffect(() => {
        const checkProStatus = async () => {
            try {
                const hasSeen = await import('@react-native-async-storage/async-storage').then(m => m.default.getItem('hasSeenProPopup'));
                if (!hasSeen) {
                    setShowProPopup(true);
                    await import('@react-native-async-storage/async-storage').then(m => m.default.setItem('hasSeenProPopup', 'true'));
                }
            } catch (e) {
                console.error('Error checking pro status', e);
            }
        };
        checkProStatus();
    }, []);

    if (!user) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
                <StatusBar style="dark" />
                
                {/* Icon Wrapper */}
                <View style={{
                    width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6',
                    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
                }}>
                    <Wallet size={36} color="#111" />
                </View>

                {/* Typography */}
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 28, textAlign: 'center', marginBottom: 12 }}>Your Hub</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, textAlign: 'center', marginBottom: 40, maxWidth: 300, lineHeight: 22 }}>
                    Track your earnings, manage your reputation, and view your mission history inside your command center.
                </Text>

                {/* Action Button */}
                <View style={{
                    width: '100%',
                    borderRadius: 28,
                    backgroundColor: '#fff',
                    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3
                }}>
                    <TouchableOpacity
                        onPress={() => signInWithGoogle()}
                        style={{
                            width: '100%', height: 56, borderRadius: 28,
                            flexDirection: 'row',
                            alignItems: 'center', justifyContent: 'center', gap: 12,
                        }}
                    >
                        <Image source={{ uri: "https://www.google.com/favicon.ico" }} style={{ width: 22, height: 22 }} contentFit="contain" />
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 15 }}>Sign in with Google</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const handleViewActivity = () => {
        router.push({ pathname: '/hub/activity', params: { role: hubRole } } as any);
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <HubLayoutEngine
                    hubRole={hubRole}
                    onRoleChange={handleRoleSwitch}
                    hostStats={hostStats}
                    seekerStats={seekerStats}
                    isBusiness={isBusiness}
                    onViewActivity={handleViewActivity}
                    drops={myDrops}
                    applications={myApplications}
                    shopLeads={shopLeads}
                    isLoading={hubRole === 'host' ? dropsLoading : hubRole === 'shop' ? leadsLoading : appsLoading}
                />
            </SafeAreaView>
        </View>
    );
}
