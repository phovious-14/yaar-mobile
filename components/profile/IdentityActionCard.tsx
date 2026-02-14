import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styled } from 'nativewind';
import { Fingerprint, Shield, ChevronRight } from 'lucide-react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

interface IdentityActionCardProps {
    className?: string;
}

export const IdentityActionCard: React.FC<IdentityActionCardProps> = ({ className }) => {
    return (
        <StyledTouchableOpacity className={`bg-[#1a1a1a] border border-white/5 rounded-[2rem] p-5 active:scale-95 transition-transform ${className}`}>
            <View className="flex-row items-center justify-between mb-2">
                <View className="w-10 h-10 rounded-full bg-blue-500/10 items-center justify-center">
                    <Fingerprint size={20} color="#3B82F6" />
                </View>
                <View className="px-2 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                    <StyledText className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Level 1</StyledText>
                </View>
            </View>

            <StyledText className="text-lg font-black text-white mb-1">Identity Verified</StyledText>
            <StyledText className="text-xs font-medium text-gray-500 leading-relaxed">
                Gov ID & Phone verified. Boost trust by linking socials.
            </StyledText>
        </StyledTouchableOpacity>
    );
};
