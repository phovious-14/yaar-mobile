import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
    ChevronDown,
    CreditCard,
    Edit3,
    LogOut,
    Search,
    ShieldCheck,
    TrendingDown,
    TrendingUp,
    Wallet, X, Zap
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
    Alert, Image,
    RefreshControl, ScrollView, Text,
    TextInput, TouchableOpacity, View
} from 'react-native';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HostDropManager } from '../../components/features/HostDropManager';
import { SeekerDashboard } from '../../components/features/SeekerDashboard';
import { useAuth } from '../../components/providers/AuthProvider';
import { useProfile } from '../../hooks/use-profile';
import { seedDrops } from '../../lib/api';

// ─── Constants ─────────────────
const TYPE_CHIPS = [
    { id: 'all', label: 'All', color: '#888' },
    { id: 'Work', label: 'Work', color: '#C1FF72' },
    { id: 'Instant', label: 'Instant', color: '#FBBF24' },
    { id: 'Hire', label: 'Job', color: '#A78BFA' },
    { id: 'Dating', label: 'Date', color: '#FB7185' },
];

const DATE_CHIPS = [
    { id: 'all', label: 'All Time' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
];

export default function HubScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, signInWithGoogle, signOut } = useAuth();
    const [hubRole, setHubRole] = useState<'host' | 'seeker'>('host');
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

    // ─── Filter State ─────────────────
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [dateRange, setDateRange] = useState('all');
    const [paidFilter, setPaidFilter] = useState<'all' | 'paid' | 'unpaid'>('all');

    // ─── Dynamic Stats State (Updated via child components) ─────────────────
    const [hostStats, setHostStats] = useState({ posted: 0, earned: 0, escrow: 0 });
    const [seekerStats, setSeekerStats] = useState({ applied: 0, earned: 0, pending: 0 });

    const { data: profile, isLoading, isFetching: refreshing, refetch: refetchProfile } = useProfile(user?.id);

    // No manual useEffect needed for profile

    const onRefresh = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        queryClient.invalidateQueries({ queryKey: [hubRole === 'host' ? 'my-drops' : 'my-applications'] });
    }, [hubRole, queryClient]);

    const handleRoleSwitch = (role: 'host' | 'seeker') => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setHubRole(role);
    };

    const handleSeed = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;
            const loc = await Location.getCurrentPositionAsync({});
            await seedDrops(loc.coords.latitude, loc.coords.longitude);
            Alert.alert('Success', 'Dummy drops added nearby!');
        } catch (e) {
            console.error(e);
        }
    };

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
                    <Image source={{ uri: "https://www.google.com/favicon.ico" }} style={{ width: 18, height: 18 }} />
                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 14 }}>Sign in with Google</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const memberYear = new Date(user.created_at).getFullYear();
    const stats = hubRole === 'host' ? hostStats : seekerStats;

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* ─── Persistent Header ─── */}
                <View style={{ paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Image
                                source={{ uri: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${user.email || user.id}` }}
                                style={{ width: 36, height: 36, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}
                            />
                            <View>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 15 }}>{user.user_metadata?.full_name?.split(' ')[0] || 'Nomad'}</Text>
                                    <View style={{ backgroundColor: 'rgba(255,215,0,0.1)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(255,215,0,0.2)' }}>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FFD700', fontSize: 10 }}>{profile?.reputation || 0} REP</Text>
                                    </View>
                                </View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#444', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2 }}>Member Since {memberYear}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            <TouchableOpacity onPress={() => router.push('/profile/edit')} style={{ padding: 8, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
                                <Edit3 size={16} color="#555" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => signOut()} style={{ padding: 8, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
                                <LogOut size={16} color="#555" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Role Switcher */}
                    <View style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginBottom: 16 }}>
                        <TouchableOpacity onPress={() => handleRoleSwitch('host')} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: hubRole === 'host' ? '#FF5733' : 'transparent' }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, color: hubRole === 'host' ? '#000' : '#555', textTransform: 'uppercase', letterSpacing: 1 }}>Host Actions</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleRoleSwitch('seeker')} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: hubRole === 'seeker' ? '#C1FF72' : 'transparent' }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, color: hubRole === 'seeker' ? '#000' : '#555', textTransform: 'uppercase', letterSpacing: 1 }}>Seeker Missions</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Stats Chips */}
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <View style={{ flex: 1, backgroundColor: 'rgba(255,215,0,0.03)', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'rgba(255,215,0,0.1)' }}>
                            <Zap size={10} color="#FFD700" fill="#FFD700" style={{ marginBottom: 4 }} />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FFD700', fontSize: 22 }}>{profile?.aura || 0}</Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,215,0,0.3)', fontSize: 7, textTransform: 'uppercase' }}>Aura Score</Text>
                        </View>
                        <View style={{ flex: 1, backgroundColor: 'rgba(34,197,94,0.03)', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'rgba(34,197,94,0.1)' }}>
                            {hubRole === 'host' ? <CreditCard size={10} color="#22C55E" style={{ marginBottom: 4 }} /> : <TrendingUp size={10} color="#22C55E" style={{ marginBottom: 4 }} />}
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#22C55E', fontSize: 22 }}>₹{(stats.earned || 0).toLocaleString('en-IN')}</Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(34,197,94,0.3)', fontSize: 7, textTransform: 'uppercase' }}>{hubRole === 'host' ? 'Total Spent' : 'Total Earned'}</Text>
                        </View>
                        <View style={{ flex: 1, backgroundColor: 'rgba(99,102,241,0.03)', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'rgba(99,102,241,0.1)' }}>
                            {hubRole === 'host' ? <ShieldCheck size={10} color="#6366F1" style={{ marginBottom: 4 }} /> : <TrendingDown size={10} color="#6366F1" style={{ marginBottom: 4 }} />}
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6366F1', fontSize: 22 }}>₹{(hubRole === 'host' ? hostStats.escrow : seekerStats.pending || 0).toLocaleString('en-IN')}</Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(99,102,241,0.3)', fontSize: 7, textTransform: 'uppercase' }}>{hubRole === 'host' ? 'In Escrow' : 'In Transit'}</Text>
                        </View>
                    </View>
                </View>

                {/* ─── Search & Quick Filters (Sticky-ish) ─── */}
                <View style={{ paddingHorizontal: 20, paddingTop: 16, backgroundColor: '#000' }}>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#0D0D0D', borderRadius: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', height: 44 }}>
                            <Search size={14} color="#555" />
                            <TextInput
                                placeholder="Search..."
                                placeholderTextColor="#333"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                style={{ flex: 1, color: '#fff', fontFamily: 'Outfit-Regular', fontSize: 14, marginLeft: 8 }}
                            />
                            {searchQuery.length > 0 && <TouchableOpacity onPress={() => setSearchQuery('')}><X size={14} color="#555" /></TouchableOpacity>}
                        </View>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                setShowAdvancedFilters(!showAdvancedFilters);
                            }}
                            style={{ width: 44, height: 44, backgroundColor: showAdvancedFilters ? 'rgba(255,87,51,0.1)' : 'rgba(255,255,255,0.03)', borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: showAdvancedFilters ? 'rgba(255,87,51,0.2)' : 'rgba(255,255,255,0.06)' }}
                        >
                            {showAdvancedFilters ? <X size={16} color="#FF5733" /> : <ChevronDown size={16} color="#fff" />}
                        </TouchableOpacity>
                    </View>

                    {/* Quick Category Filter */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 16 }}>
                        {TYPE_CHIPS.map(chip => (
                            <TouchableOpacity
                                key={chip.id}
                                onPress={() => {
                                    Haptics.selectionAsync();
                                    setTypeFilter(chip.id);
                                }}
                                style={{
                                    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
                                    backgroundColor: typeFilter === chip.id ? `${chip.color}15` : 'rgba(255,255,255,0.02)',
                                    borderWidth: 1, borderColor: typeFilter === chip.id ? `${chip.color}30` : 'rgba(255,255,255,0.05)',
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 10, color: typeFilter === chip.id ? chip.color : '#444', textTransform: 'uppercase' }}>{chip.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Advanced Filters (Collapsible) */}
                    {showAdvancedFilters && (
                        <Animated.View entering={FadeInUp.duration(300)} layout={Layout.springify()} style={{ paddingBottom: 16, gap: 12 }}>
                            <View>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#444', fontSize: 9, textTransform: 'uppercase', marginBottom: 8, letterSpacing: 1 }}>Timeline</Text>
                                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                                    {DATE_CHIPS.map(chip => (
                                        <TouchableOpacity
                                            key={chip.id}
                                            onPress={() => setDateRange(chip.id)}
                                            style={{
                                                paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
                                                backgroundColor: dateRange === chip.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                                                borderWidth: 1, borderColor: dateRange === chip.id ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)'
                                            }}
                                        >
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Medium', fontSize: 9, color: dateRange === chip.id ? '#fff' : '#444' }}>{chip.label}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                            {hubRole === 'host' && (
                                <View>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#444', fontSize: 9, textTransform: 'uppercase', marginBottom: 8, letterSpacing: 1 }}>Payment Status</Text>
                                    <View style={{ flexDirection: 'row', gap: 6 }}>
                                        {(['all', 'paid', 'unpaid'] as const).map(p => (
                                            <TouchableOpacity
                                                key={p}
                                                onPress={() => setPaidFilter(p)}
                                                style={{
                                                    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
                                                    backgroundColor: paidFilter === p ? 'rgba(34,197,94,0.1)' : 'transparent',
                                                    borderWidth: 1, borderColor: paidFilter === p ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.05)'
                                                }}
                                            >
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Medium', fontSize: 9, color: paidFilter === p ? '#22C55E' : '#444', textTransform: 'uppercase' }}>{p}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            )}
                        </Animated.View>
                    )}
                </View>

                {/* ─── Content Area ─── */}
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
                    keyboardShouldPersistTaps="handled"
                >
                    {hubRole === 'host'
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
                        />
                    }
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
