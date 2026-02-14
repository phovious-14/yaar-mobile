import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styled } from 'nativewind';
import { CreditCard, Plus } from 'lucide-react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

interface PaymentMethodsCardProps {
    className?: string;
}

export const PaymentMethodsCard: React.FC<PaymentMethodsCardProps> = ({ className }) => {
    return (
        <StyledView className={`bg-[#111] border border-white/5 rounded-[2rem] p-5 ${className}`}>
            <StyledText className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <View className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2" />
                Payment Methods
            </StyledText>

            <View className="flex-row items-center gap-3">
                <View className="w-12 h-8 rounded bg-white/10 border border-white/5 items-center justify-center">
                    <CreditCard size={16} color="white" />
                </View>
                <View className="flex-1">
                    <StyledText className="text-sm font-bold text-white">Visa ending in 4242</StyledText>
                    <StyledText className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Primary</StyledText>
                </View>
            </View>

            <StyledTouchableOpacity className="mt-4 w-full py-3 rounded-xl border border-dashed border-white/20 flex-row items-center justify-center gap-2 active:bg-white/5">
                <Plus size={14} color="#9CA3AF" />
                <StyledText className="text-xs font-bold text-gray-400 uppercase tracking-wider">Add Method</StyledText>
            </StyledTouchableOpacity>
        </StyledView>
    );
};
