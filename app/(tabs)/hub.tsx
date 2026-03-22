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
import { useMyDrops } from '../../hooks/use-drops';
import { seedDrops } from '../../lib/api';
import Theme from '../../constants/Theme';

export default function HubScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, signInWithGoogle, signOut } = useAuth();
    const { showToast } = useToast();
    const [hubRole, setHubRole] = useState<'host' | 'seeker'>('host');

    // ─── Dynamic Stats State ─────────────────
    const [hostStats, setHostStats] = useState({ posted: 0, earned: 0, escrow: 0 });
    const [seekerStats, setSeekerStats] = useState({ applied: 0, earned: 0, pending: 0 });

    // ─── Fetch data for preview ─────────────────
    const { data: myDrops = [], isLoading: dropsLoading } = useMyDrops(user?.id);
    const { data: myApplications = [], isLoading: appsLoading } = useMyApplications(user?.id);

    const onRefresh = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        queryClient.invalidateQueries({ queryKey: [hubRole === 'host' ? 'my-drops' : 'my-applications'] });
    }, [hubRole, queryClient]);

    const handleRoleSwitch = (role: 'host' | 'seeker') => {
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
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
                <StatusBar style="dark" />
                <View style={{
                    width: 72, height: 72, borderRadius: 0, backgroundColor: '#fff',
                    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
                    borderWidth: 1, borderColor: '#000'
                }}>
                    <Wallet size={32} color="#000" />
                </View>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24, textAlign: 'center', marginBottom: 12, textTransform: 'uppercase', fontStyle: 'italic' }}>My Hub</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, textAlign: 'center', marginBottom: 40, maxWidth: 280, textTransform: 'uppercase', lineHeight: 18, letterSpacing: 1 }}>
                    Track your earnings, manage reputation, and view your mission history.
                </Text>
                <TouchableOpacity
                    onPress={() => signInWithGoogle()}
                    style={{
                        width: '100%', height: 56, borderRadius: 0,
                        backgroundColor: '#fff', flexDirection: 'row',
                        alignItems: 'center', justifyContent: 'center', gap: 12,
                        borderWidth: 1, borderColor: '#000'
                    }}
                >
                    <Image source={{ uri: "https://www.google.com/favicon.ico" }} style={{ width: 22, height: 22 }} contentFit="contain" />
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 14, textTransform: 'uppercase' }}>Sign in with Google</Text>
                </TouchableOpacity>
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
                    onViewActivity={handleViewActivity}
                    drops={myDrops}
                    applications={myApplications}
                    isLoading={hubRole === 'host' ? dropsLoading : appsLoading}
                />
            </SafeAreaView>
        </View>
    );
}
