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
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
            {/* Left Box */}
            <View style={{ 
                flex: 1, backgroundColor: '#fff', borderRadius: 24,
                shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3
            }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => router.push({
                        pathname: '/finance/dashboard',
                        params: { type: hubRole === 'host' ? 'spent' : 'earned' }
                    } as any)}
                    style={{ 
                        flex: 1, padding: 20, justifyContent: 'center',
                    }}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFF3F0', alignItems: 'center', justifyContent: 'center' }}>
                            {hubRole === 'host' ? <CreditCard size={12} color="#FF5733" /> : <TrendingUp size={12} color="#FF5733" />}
                        </View>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2 }}>
                            {hubRole === 'host' ? 'Spent' : 'Earned'}
                        </Text>
                    </View>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24 }}>
                        ₹{(hubRole === 'host' ? (profile?.total_spent || 0) : (profile?.total_earned || 0)).toLocaleString('en-IN')}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Right Box */}
            <View style={{ 
                flex: 1, backgroundColor: '#111', borderRadius: 24, 
                shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5
            }}>
                <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                            {hubRole === 'host' ? <ShieldCheck size={12} color="#fff" /> : <TrendingDown size={12} color="#fff" />}
                        </View>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: 'rgba(255,255,255,0.5)', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2 }}>
                            {hubRole === 'host' ? 'Escrow' : 'Transit'}
                        </Text>
                    </View>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 24 }}>
                        ₹{(hubRole === 'host' ? hostStats.escrow : seekerStats.pending || 0).toLocaleString('en-IN')}
                    </Text>
                </View>
            </View>
        </View>
    );
}
