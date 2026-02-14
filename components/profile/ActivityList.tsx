import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styled } from 'nativewind';
import { ArrowRight, History } from 'lucide-react-native';
import { MissionHistoryItem, MissionActivityItem } from './MissionHistoryItem';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

interface ActivityListProps {
    title: string;
    items: MissionActivityItem[];
}

export function ActivityList({ title, items }: ActivityListProps) {
    return (
        <View className="mt-6">
            <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center gap-2">
                    <History size={16} color="gray" />
                    <StyledText className="text-xs font-black text-gray-500 uppercase tracking-widest">{title}</StyledText>
                </View>
                <StyledTouchableOpacity className="flex-row items-center gap-1">
                    <StyledText className="text-xs text-white">View All</StyledText>
                    <ArrowRight size={12} color="white" />
                </StyledTouchableOpacity>
            </View>

            <View>
                {items.length === 0 ? (
                    <StyledText className="text-center py-8 text-gray-500 text-xs">No activity yet.</StyledText>
                ) : (
                    items.map((item) => (
                        <MissionHistoryItem key={item.id} item={item} />
                    ))
                )}
            </View>
        </View>
    );
}
