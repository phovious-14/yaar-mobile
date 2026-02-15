import { useRouter } from 'expo-router';
import { ArrowUpRight, CreditCard, ShieldCheck, TrendingDown, TrendingUp, Zap } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useProfile } from '../../hooks/use-profile';
import { useAuth } from '../providers/AuthProvider';

interface StatsRowProps {
    hubRole: 'host' | 'seeker';
    hostStats: { posted: number; earned: number; escrow: number };
    seekerStats: { applied: number; earned: number; pending: number };
}

export function StatsRow({ hubRole, hostStats, seekerStats }: StatsRowProps) {
    const router = useRouter();
    const { user } = useAuth();
    const { data: profile } = useProfile(user?.id);
    const stats = hubRole === 'host' ? hostStats : seekerStats;

    return (
        <View style={{ height: 210, flexDirection: 'row', gap: 12, marginBottom: 8 }}>
            {/* Left Column: Large Aura Card */}
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/aura/redemption' as any)}
                style={{ flex: 5, backgroundColor: 'rgba(255,215,0,0.03)', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: 'rgba(255,215,0,0.1)', justifyContent: 'space-between' }}
            >
                <View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,215,0,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                            <Zap size={20} color="#FFD700" fill="#FFD700" />
                        </View>
                        <View style={{ backgroundColor: 'rgba(255,215,0,0.1)', padding: 6, borderRadius: 50 }}>
                            <ArrowUpRight size={12} color="#FFD700" />
                        </View>
                    </View>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,215,0,0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>Aura Score</Text>
                </View>
                <View>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#FFD700', fontSize: 42, lineHeight: 46 }}>{profile?.aura || 0}</Text>
                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', fontSize: 12, marginTop: 4 }}>High Reputation</Text>
                </View>
            </TouchableOpacity>

            {/* Right Column: Stacked Financial Cards */}
            <View style={{ flex: 4, gap: 12 }}>
                {/* Top Right: Earned/Spent */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => router.push({
                        pathname: '/finance/dashboard',
                        params: { type: hubRole === 'host' ? 'spent' : 'earned' }
                    } as any)}
                    style={{ flex: 1, backgroundColor: 'rgba(34,197,94,0.03)', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(34,197,94,0.1)', justifyContent: 'center' }}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        {hubRole === 'host' ? <CreditCard size={14} color="#22C55E" /> : <TrendingUp size={14} color="#22C55E" />}
                        <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(34,197,94,0.5)', fontSize: 10, textTransform: 'uppercase' }}>{hubRole === 'host' ? 'Total Spent' : 'Total Earned'}</Text>
                    </View>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#22C55E', fontSize: 22 }}>
                        ₹{(hubRole === 'host' ? (profile?.total_spent || 0) : (profile?.total_earned || 0)).toLocaleString('en-IN')}
                    </Text>
                </TouchableOpacity>

                {/* Bottom Right: Escrow/Pending */}
                <View style={{ flex: 1, backgroundColor: 'rgba(99,102,241,0.03)', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(99,102,241,0.1)', justifyContent: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        {hubRole === 'host' ? <ShieldCheck size={14} color="#6366F1" /> : <TrendingDown size={14} color="#6366F1" />}
                        <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(99,102,241,0.5)', fontSize: 10, textTransform: 'uppercase' }}>{hubRole === 'host' ? 'In Escrow' : 'In Transit'}</Text>
                    </View>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#6366F1', fontSize: 22 }}>₹{(hubRole === 'host' ? hostStats.escrow : seekerStats.pending || 0).toLocaleString('en-IN')}</Text>
                </View>
            </View>
        </View>
    );
}
