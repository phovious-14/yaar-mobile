import { useRouter } from 'expo-router';
import { ArrowUpRight, CreditCard, ShieldCheck, TrendingDown, TrendingUp, Zap } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useProfile } from '../../hooks/use-profile';
import Theme from '../../constants/Theme';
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
        <View style={{ flexDirection: 'row', gap: Theme.spacing[3], marginBottom: Theme.spacing[2], minHeight: 120 }}>
            {/* Left: Earned/Spent */}
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push({
                    pathname: '/finance/dashboard',
                    params: { type: hubRole === 'host' ? 'spent' : 'earned' }
                } as any)}
                style={{ flex: 1, backgroundColor: 'rgba(34,197,94,0.03)', borderRadius: Theme.radius.lg, padding: Theme.spacing[4], borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)', justifyContent: 'center' }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2], marginBottom: Theme.spacing[1] }}>
                    {hubRole === 'host' ? <CreditCard size={14} color="#22C55E" /> : <TrendingUp size={14} color="#22C55E" />}
                    <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: 'rgba(34,197,94,0.5)', fontSize: Theme.typography.fontSize.xs, textTransform: 'uppercase' }}>{hubRole === 'host' ? 'Total Spent' : 'Total Earned'}</Text>
                </View>
                <Text style={{ fontFamily: Theme.typography.fontFamily.syne, color: '#22C55E', fontSize: Theme.typography.fontSize['2xl'] }}>
                    ₹{(hubRole === 'host' ? (profile?.total_spent || 0) : (profile?.total_earned || 0)).toLocaleString('en-IN')}
                </Text>
            </TouchableOpacity>

            {/* Right: Escrow/Pending */}
            <View style={{ flex: 1, backgroundColor: 'rgba(99,102,241,0.03)', borderRadius: Theme.radius.lg, padding: Theme.spacing[4], borderWidth: 1, borderColor: 'rgba(99,102,241,0.2)', justifyContent: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2], marginBottom: Theme.spacing[1] }}>
                    {hubRole === 'host' ? <ShieldCheck size={14} color="#6366F1" /> : <TrendingDown size={14} color="#6366F1" />}
                    <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: 'rgba(99,102,241,0.5)', fontSize: Theme.typography.fontSize.xs, textTransform: 'uppercase' }}>{hubRole === 'host' ? 'In Escrow' : 'In Transit'}</Text>
                </View>
                <Text style={{ fontFamily: Theme.typography.fontFamily.syne, color: '#6366F1', fontSize: Theme.typography.fontSize['2xl'] }}>₹{(hubRole === 'host' ? hostStats.escrow : seekerStats.pending || 0).toLocaleString('en-IN')}</Text>
            </View>
        </View>
    );
}
