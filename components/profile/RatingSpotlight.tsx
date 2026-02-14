import React from 'react';
import { View, Text } from 'react-native';
import { styled } from 'nativewind';
import { Star, MessageCircle } from 'lucide-react-native';

const StyledView = styled(View);
const StyledText = styled(Text);

interface RatingSpotlightProps {
    rating: number;
    reviewCount: number;
    className?: string;
}

export const RatingSpotlight: React.FC<RatingSpotlightProps> = ({ rating, reviewCount, className }) => {
    return (
        <StyledView className={`bg-[#1a1a1a] border border-white/5 rounded-[2rem] p-5 ${className}`}>
            <StyledText className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <View className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-2" />
                Reputation
            </StyledText>

            <View className="flex-row items-end justify-between">
                <View>
                    <View className="flex-row items-center gap-2 mb-1">
                        <StyledText className="text-4xl font-black text-white leading-none">{rating}</StyledText>
                        <Star fill="#EAB308" color="#EAB308" size={20} />
                    </View>
                    <StyledText className="text-xs font-bold text-gray-500 uppercase tracking-wider">Average Rating</StyledText>
                </View>

                <View className="items-end">
                    <View className="flex-row items-center gap-2 mb-1">
                        <StyledText className="text-xl font-black text-white">{reviewCount}</StyledText>
                        <MessageCircle size={16} color="#6B7280" />
                    </View>
                    <StyledText className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Reviews</StyledText>
                </View>
            </View>
        </StyledView>
    );
};
