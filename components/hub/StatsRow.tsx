import { useRouter } from 'expo-router';
import { CreditCard, TrendingDown, TrendingUp, ShieldCheck } from 'lucide-react-native';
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

    return (
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
            {/* Left Box */}
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push({
                    pathname: '/finance/dashboard',
                    params: { type: hubRole === 'host' ? 'spent' : 'earned' }
                } as any)}
                style={{ 
                    flex: 1, backgroundColor: '#fff', borderRadius: 0, padding: 16, 
                    borderWidth: 1, borderColor: '#000', justifyContent: 'center',
                    borderBottomWidth: 4, borderBottomColor: '#FF5733'
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    {hubRole === 'host' ? <CreditCard size={12} color="#FF5733" /> : <TrendingUp size={12} color="#FF5733" />}
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>
                        {hubRole === 'host' ? 'TOTAL_SPENT' : 'TOTAL_EARNED'}
                    </Text>
                </View>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24 }}>
                    ₹{(hubRole === 'host' ? (profile?.total_spent || 0) : (profile?.total_earned || 0)).toLocaleString('en-IN')}
                </Text>
            </TouchableOpacity>

            {/* Right Box: Flattened */}
            <View style={{ 
                flex: 1, backgroundColor: '#fff', borderRadius: 0, padding: 16, 
                borderWidth: 1, borderColor: '#000', justifyContent: 'center',
                borderBottomWidth: 4, borderBottomColor: '#FF5733'
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    {hubRole === 'host' ? <ShieldCheck size={12} color="#000" /> : <TrendingDown size={12} color="#000" />}
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>
                        {hubRole === 'host' ? 'IN_ESCROW' : 'IN_TRANSIT'}
                    </Text>
                </View>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24 }}>
                    ₹{(hubRole === 'host' ? hostStats.escrow : seekerStats.pending || 0).toLocaleString('en-IN')}
                </Text>
            </View>
        </View>
    );
}
