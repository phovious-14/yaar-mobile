import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styled } from 'nativewind';
import { ChevronDown, MapPin, Clock, Star, User } from 'lucide-react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

export interface MissionActivityItem {
    id: string;
    title: string;
    type: "Work" | "Hire" | "Spend" | "Redeem";
    category: string;
    amount: number;
    moneyAmount?: number;
    isPositive: boolean;
    date: string;
    location?: string;
    counterparty?: string;
    rating?: number;
    duration?: string;
    status?: "Completed" | "Pending" | "Cancelled";
}

interface MissionHistoryItemProps {
    item: MissionActivityItem;
}

export function MissionHistoryItem({ item }: MissionHistoryItemProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const formatMoney = (amount: number) => {
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'Work': return '⚡';
            case 'Hire': return '🤝';
            case 'Redeem': return '🎁';
            default: return '💸';
        }
    };

    return (
        <View className="border-b border-white/5 last:border-0 overflow-hidden">
            {/* Main Row */}
            <StyledTouchableOpacity
                onPress={() => setIsExpanded(!isExpanded)}
                className="flex-row items-center justify-between py-4"
                activeOpacity={0.7}
            >
                <View className="flex-row items-center gap-4 flex-1">
                    <View className={`w-12 h-12 rounded-full items-center justify-center border bg-[#111] ${item.isPositive ? 'border-green-500/20' : 'border-red-500/20'}`}>
                        <StyledText className="text-xl">{getIcon(item.type)}</StyledText>
                    </View>
                    <View className="flex-1">
                        <StyledText className="font-sans-bold text-sm text-gray-200" numberOfLines={1}>{item.title}</StyledText>
                        <StyledText className="text-xs font-sans-medium text-gray-500 mt-0.5">{item.category} • {item.date}</StyledText>
                    </View>
                </View>

                <View className="items-end gap-1 ml-2">
                    <View className="items-end">
                        {item.moneyAmount !== undefined && (
                            <StyledText className="font-num-bold text-sm text-white">
                                {item.isPositive ? "+" : "-"} {formatMoney(item.moneyAmount)}
                            </StyledText>
                        )}
                        <StyledText className={`font-sans-bold text-[10px] uppercase tracking-wide ${item.isPositive ? 'text-[#A78BFA]' : 'text-gray-500'}`}>
                            {item.isPositive ? "+" : "-"}{item.amount} Aura
                        </StyledText>
                    </View>
                    <ChevronDown size={14} color="gray" style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }} />
                </View>
            </StyledTouchableOpacity>

            {/* Expanded Details */}
            {isExpanded && (
                <View className="bg-white/5 rounded-lg p-5 mb-4 border border-white/5">
                    <View className="flex-row justify-between items-center mb-4">
                        <StyledText className="text-gray-500 uppercase tracking-wider font-bold text-xs">Transaction Details</StyledText>
                        <View className={`px-2 py-1 rounded border ${item.status === 'Completed' ? 'bg-green-400/10 border-green-400/20' : 'bg-yellow-400/10 border-yellow-400/20'}`}>
                            <StyledText className={`text-[10px] font-bold uppercase ${item.status === 'Completed' ? 'text-green-400' : 'text-yellow-400'}`}>
                                {item.status || 'Completed'}
                            </StyledText>
                        </View>
                    </View>

                    <View className="gap-4">
                        <View>
                            <View className="flex-row items-center gap-2 mb-1">
                                <User size={12} color="gray" />
                                <StyledText className="text-gray-500 text-xs uppercase font-bold tracking-wide">{item.isPositive ? "Hosted By" : "Seeker"}</StyledText>
                            </View>
                            <StyledText className="text-white text-sm font-medium">{item.counterparty || "Unknown"}</StyledText>
                        </View>
                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <View className="flex-row items-center gap-2 mb-1">
                                    <MapPin size={12} color="gray" />
                                    <StyledText className="text-gray-500 text-xs uppercase font-bold tracking-wide">Location</StyledText>
                                </View>
                                <StyledText className="text-white text-sm font-medium">{item.location || "Remote"}</StyledText>
                            </View>
                            <View className="flex-1">
                                <View className="flex-row items-center gap-2 mb-1">
                                    <Clock size={12} color="gray" />
                                    <StyledText className="text-gray-500 text-xs uppercase font-bold tracking-wide">Duration</StyledText>
                                </View>
                                <StyledText className="text-white text-sm font-medium">{item.duration || "N/A"}</StyledText>
                            </View>
                        </View>
                    </View>

                    <View className="border-t border-white/5 mt-4 pt-3 flex-row gap-3">
                        <StyledTouchableOpacity className="flex-1 py-3 bg-white/5 rounded-xl items-center border border-white/5">
                            <StyledText className="text-white text-xs font-bold">View Receipt</StyledText>
                        </StyledTouchableOpacity>
                        <StyledTouchableOpacity className="flex-1 py-3 bg-white/5 rounded-xl items-center border border-white/5">
                            <StyledText className="text-white text-xs font-bold">{item.isPositive ? "Report Issue" : "Tip User"}</StyledText>
                        </StyledTouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
}
