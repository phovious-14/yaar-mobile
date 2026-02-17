import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Wallet } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HostDropManager } from '../../components/features/HostDropManager';
import { SeekerDashboard } from '../../components/features/SeekerDashboard';
import { HubLayoutEngine } from '../../components/hub/HubLayoutEngine';
import { useAuth } from '../../components/providers/AuthProvider';
import { useToast } from '../../components/providers/ToastProvider';
import { seedDrops } from '../../lib/api';

export default function HubScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, signInWithGoogle, signOut } = useAuth();
    const { showToast } = useToast();
    const [hubRole, setHubRole] = useState<'host' | 'seeker'>('host');

    // ─── Filter State ─────────────────
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [dateRange, setDateRange] = useState('all');
    const [paidFilter, setPaidFilter] = useState<'all' | 'paid' | 'unpaid'>('all');

    // ─── Dynamic Stats State (Updated via child components) ─────────────────
    const [hostStats, setHostStats] = useState({ posted: 0, earned: 0, escrow: 0 });
    const [seekerStats, setSeekerStats] = useState({ applied: 0, earned: 0, pending: 0 });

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
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
                <StatusBar style="light" />
                <View style={{
                    width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.04)',
                    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                }}>
                    <Wallet size={28} color="#666" />
                </View>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 22, textAlign: 'center', marginBottom: 6 }}>My Hub</Text>
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#555', fontSize: 13, textAlign: 'center', marginBottom: 28, maxWidth: 260 }}>
                    Track your earnings, manage reputation, and view your mission history.
                </Text>
                <TouchableOpacity
                    onPress={() => signInWithGoogle()}
                    style={{
                        width: '100%', height: 50, borderRadius: 14,
                        backgroundColor: '#fff', flexDirection: 'row',
                        alignItems: 'center', justifyContent: 'center', gap: 10,
                    }}
                >
                    <Image source={{ uri: "https://www.google.com/favicon.ico" }} style={{ width: 18, height: 18 }} contentFit="contain" />
                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 14 }}>Sign in with Google</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const renderDataContent = () => {
        return hubRole === 'host'
            ? <HostDropManager
                searchQuery={searchQuery}
                typeFilter={typeFilter}
                dateRange={dateRange}
                paidFilter={paidFilter}
                onStatsUpdate={setHostStats}
            />
            : <SeekerDashboard
                searchQuery={searchQuery}
                typeFilter={typeFilter}
                dateRange={dateRange}
                paidFilter={paidFilter}
                onStatsUpdate={setSeekerStats}
            />;
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <HubLayoutEngine
                    renderContent={renderDataContent}
                    hubRole={hubRole}
                    onRoleChange={handleRoleSwitch}
                    hostStats={hostStats}
                    seekerStats={seekerStats}
                    filterProps={{
                        searchQuery, setSearchQuery,
                        typeFilter, setTypeFilter,
                        dateRange, setDateRange,
                        paidFilter, setPaidFilter
                    }}
                />
            </SafeAreaView>
        </View>
    );
}
