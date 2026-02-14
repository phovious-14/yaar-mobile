import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styled } from 'nativewind';
import { LucideIcon } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

interface FinancialCardProps {
    label: string;
    amount: string;
    subtext: string;
    icon: LucideIcon;
    theme: "green" | "red" | "blue";
    onPress?: () => void;
}

export function FinancialCard({ label, amount, subtext, icon: Icon, theme, onPress }: FinancialCardProps) {
    const themeColors = {
        green: ['#4ade80', '#10b981', '#16a34a'],
        red: ['#ef4444', '#f43f5e', '#dc2626'],
        blue: ['#60a5fa', '#6366f1', '#2563eb']
    };

    return (
        <StyledTouchableOpacity
            onPress={onPress}
            activeOpacity={0.9}
            className="w-full h-40 rounded-[2rem] overflow-hidden shadow-xl mb-4"
        >
            <LinearGradient
                colors={themeColors[theme] as [string, string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ flex: 1, padding: 24, justifyContent: 'space-between' }}
            >
                {/* Top Row */}
                <View className="flex-row items-center gap-2">
                    <View className="w-8 h-8 rounded-full bg-black/10 items-center justify-center border border-black/5">
                        <Icon size={16} color="white" />
                    </View>
                    <StyledText className="text-xs font-black text-white/80 uppercase tracking-widest">Yaar Finance</StyledText>
                </View>

                {/* Center Amount */}
                <View>
                    <StyledText className="text-white/80 font-sans-bold uppercase text-[10px] tracking-widest mb-1">{label}</StyledText>
                    <StyledText className="text-3xl font-num-bold text-white tracking-tighter">{amount}</StyledText>
                </View>

                {/* Bottom Row */}
                <View className="flex-row justify-between items-end">
                    <StyledText className="text-[10px] font-sans-bold text-white/60 uppercase tracking-wider">{subtext}</StyledText>
                    {/* Chip Visual */}
                    <View className="w-8 h-5 bg-yellow-200/20 rounded-md border border-yellow-200/30 items-center justify-center">
                        <View className="w-6 h-3 border border-yellow-200/20 rounded-sm" />
                    </View>
                </View>
            </LinearGradient>
        </StyledTouchableOpacity>
    );
}
