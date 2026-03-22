import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styled } from 'nativewind';
import { ChevronDown, MapPin, Clock, User } from 'lucide-react-native';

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
        <View style={{ backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#000' }}>
            {/* Main Row */}
            <TouchableOpacity
                onPress={() => setIsExpanded(!isExpanded)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 20, paddingHorizontal: 16 }}
                activeOpacity={0.8}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 }}>
                    <View style={{ 
                        width: 48, height: 48, borderRadius: 0, alignItems: 'center', justifyContent: 'center', 
                        borderWidth: 2, borderColor: '#000', backgroundColor: '#fff' 
                    }}>
                        <Text style={{ fontSize: 20 }}>{getIcon(item.type)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 13, color: '#000', textTransform: 'uppercase', fontStyle: 'italic' }} numberOfLines={1}>
                            {item.title}
                        </Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 9, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                            {item.category} • {item.date}
                        </Text>
                    </View>
                </View>

                <View style={{ alignItems: 'flex-end', gap: 4, marginLeft: 8 }}>
                    <View style={{ alignItems: 'flex-end' }}>
                        {item.moneyAmount !== undefined && (
                            <Text style={{ fontFamily: 'Syne-Bold', fontSize: 14, color: '#000', fontStyle: 'italic' }}>
                                {item.isPositive ? "+" : "-"} {formatMoney(item.moneyAmount)}
                            </Text>
                        )}
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 9, color: item.isPositive ? '#FF5733' : '#888', textTransform: 'uppercase', letterSpacing: 1 }}>
                            {item.isPositive ? "+" : "-"}{item.amount} AURA
                        </Text>
                    </View>
                    <ChevronDown size={14} color="#000" style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }} />
                </View>
            </TouchableOpacity>

            {/* Expanded Details */}
            {isExpanded && (
                <View style={{ backgroundColor: '#fff', padding: 24, borderTopWidth: 2, borderTopColor: '#000', borderStyle: 'dashed' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 2 }}>
                            LOG_ENTRY_{item.id.slice(0, 8).toUpperCase()}
                        </Text>
                        <View style={{ 
                            paddingHorizontal: 12, paddingVertical: 4, borderRadius: 0, borderWidth: 2, 
                            borderColor: '#000', backgroundColor: item.status === 'Completed' ? '#FF5733' : '#fff' 
                        }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 9, color: '#000', textTransform: 'uppercase' }}>
                                {item.status || 'COMPLETED'}
                            </Text>
                        </View>
                    </View>

                    <View style={{ gap: 20 }}>
                        <View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <User size={12} color="#000" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>
                                    {item.isPositive ? "HOSTED_BY" : "SEEKER_UID"}
                                </Text>
                            </View>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>
                                {item.counterparty || "UNKNOWN_NODE"}
                            </Text>
                        </View>
                        
                        <View style={{ flexDirection: 'row', gap: 24 }}>
                            <View style={{ flex: 1 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                    <MapPin size={12} color="#000" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>COORDINATES</Text>
                                </View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>
                                    {item.location || "REMOTE_LINK"}
                                </Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                    <Clock size={12} color="#000" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 }}>SESSION_TIME</Text>
                                </View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>
                                    {item.duration || "N/A"}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={{ marginTop: 32, flexDirection: 'row', gap: 12 }}>
                        <TouchableOpacity style={{ 
                            flex: 1, height: 50, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', 
                            borderWidth: 2, borderColor: '#000',
                            shadowColor: '#000', shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0
                        }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11, textTransform: 'uppercase' }}>RECEIPT</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ 
                            flex: 1, height: 50, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', 
                            borderWidth: 2, borderColor: '#000',
                            shadowColor: '#000', shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0
                        }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 11, textTransform: 'uppercase' }}>
                                {item.isPositive ? "REPORT" : "TIP"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
}

