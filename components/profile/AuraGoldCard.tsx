import { LinearGradient } from 'expo-linear-gradient';
import { QrCode, Zap } from 'lucide-react-native';
import { styled } from 'nativewind';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

interface AuraGoldCardProps {
    auraBalance: number;
    memberSince: string;
    onPress?: () => void;
}

export function AuraGoldCard({ auraBalance, memberSince, onPress }: AuraGoldCardProps) {
    return (
        <StyledTouchableOpacity
            onPress={onPress}
            activeOpacity={0.9}
            className="w-full h-48 rounded-[2rem] overflow-hidden shadow-2xl mb-4"
            style={{ shadowColor: '#FFD700', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 5 }}
        >
            <LinearGradient
                colors={['#FFD700', '#FDB931', '#Cca43b']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ flex: 1, padding: 24, justifyContent: 'space-between' }}
            >
                {/* Texture Overlay (simulated with opacity) */}
                <View className="absolute inset-0 bg-white/5" pointerEvents="none" />

                {/* Top Row */}
                <View className="flex-row justify-between items-start">
                    <View className="flex-row items-center gap-2">
                        <View className="w-8 h-8 rounded-full bg-black/10 items-center justify-center border border-black/5">
                            <Zap size={14} color="black" fill="black" />
                        </View>
                        <StyledText className="text-[10px] font-display-bold text-black/60 uppercase tracking-widest">Yaar Member</StyledText>
                    </View>
                    <StyledText className="text-[9px] font-sans-bold text-black/40 uppercase tracking-wider">Since {memberSince}</StyledText>
                </View>

                {/* Center Balance */}
                <View>
                    <StyledText className="text-black/70 font-sans-bold uppercase text-[10px] tracking-widest mb-1">Total Aura Balance</StyledText>
                    <View className="flex-row items-baseline gap-2">
                        <StyledText className="text-4xl font-num-bold text-black tracking-tighter">{auraBalance.toLocaleString()}</StyledText>
                        <StyledText className="text-base font-sans-bold text-black/50">pts</StyledText>
                    </View>
                </View>

                {/* Bottom Row */}
                <View className="flex-row justify-between items-end">
                    <View className="flex-row gap-2">
                        <View className="border border-black/10 px-3 py-1.5 rounded-full">
                            <StyledText className="text-[10px] font-bold text-black/50 uppercase tracking-widest">View History</StyledText>
                        </View>
                        <StyledTouchableOpacity
                            onPress={(e) => {
                                e.stopPropagation();
                                onPress?.(); // This will trigger the navigation if handled by parent
                            }}
                            className="border border-black/10 px-3 py-1.5 rounded-full bg-black/5"
                        >
                            <StyledText className="text-[10px] font-bold text-black/80 uppercase tracking-widest">Referrals</StyledText>
                        </StyledTouchableOpacity>
                    </View>
                    <View className="p-2 bg-black/10 rounded-lg border border-black/5">
                        <QrCode size={20} color="rgba(0,0,0,0.8)" />
                    </View>
                </View>
            </LinearGradient>
        </StyledTouchableOpacity >
    );
}
