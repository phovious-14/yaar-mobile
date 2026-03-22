
import { Image } from 'expo-image';
import { Clock, MapPin } from 'lucide-react-native';
import * as React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Theme from '../../constants/Theme';
import { formatScheduled, formatTimeAgo } from '../../lib/date-utils';
import { Drop } from '../../types';

interface DropCardProps {
    drop: Drop;
    userLocation?: { lat: number; lng: number } | null;
    onPress?: () => void;
}

/** Haversine formula — returns distance in km */
function getDistanceKm(
    lat1: number, lon1: number,
    lat2: number, lon2: number,
): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#000', bg: '#fff', border: '#000', label: 'WORK' },
    Instant: { accent: '#FF5733', bg: '#fff', border: '#000', label: 'URGENT' },
    Hire: { accent: '#000', bg: '#000', border: '#000', label: 'JOB' },
    Dating: { accent: '#FF5733', bg: '#fff', border: '#000', label: 'DROP' },
};

const BOUNTY_LABELS: Record<string, string> = {
    Hire: 'Salary',
    Dating: 'Treat',
    Work: 'Bounty',
    Instant: 'Bounty',
};

export function DropCard({ drop, userLocation, onPress }: DropCardProps) {
    const isJob = drop.type === 'Hire';
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];

    const hostName = drop.host?.name || 'Anonymous';
    const hostAvatar = drop.host?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${hostName}`;
    const hostReputation = drop.host?.reputation;
    const locationName = drop.location_name || drop.location?.name || 'Nearby';

    // Calculate distance
    const dropLat = drop.location_lat ?? drop.location?.lat;
    const dropLng = drop.location_lng ?? drop.location?.lng;
    let distanceText: string | null = null;
    if (userLocation && dropLat != null && dropLng != null) {
        const km = getDistanceKm(userLocation.lat, userLocation.lng, dropLat, dropLng);
        distanceText = km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
    }

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPress}
            style={{
                marginBottom: 20, 
                borderRadius: 0, 
                backgroundColor: isJob ? '#000' : '#fff',
                borderWidth: 1,
                borderColor: '#000',
            }}
        >
            {/* Header: Simplified (No internal boxes) */}
            <View style={{
                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Image 
                        source={{ uri: hostAvatar }} 
                        style={{ 
                            width: 38, height: 38, 
                            borderRadius: 0, 
                            borderWidth: 1, 
                            borderColor: isJob ? '#fff' : '#000' 
                        }} 
                        contentFit="cover" 
                    />
                    <View>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: isJob ? '#fff' : '#000', fontSize: 13, textTransform: 'uppercase' }}>{hostName}</Text>
                        {hostReputation != null && (
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase', marginTop: 2 }}>
                                • REP_SCORE: {hostReputation}
                            </Text>
                        )}
                    </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{
                        fontFamily: 'SpaceGrotesk-Bold',
                        color: '#888',
                        fontSize: 9, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2,
                    }}>{BOUNTY_LABELS[drop.type]?.toUpperCase() || 'BOUNTY'}</Text>
                    <Text style={{
                        fontFamily: 'SpaceGrotesk-Bold',
                        color: isJob ? '#fff' : '#000',
                        fontSize: 22,
                    }}>₹{(drop.bounty || 0).toLocaleString()}</Text>
                </View>
            </View>

            {/* Drop Image (Full Width) */}
            {drop.image_url && (
                <View style={{
                    width: '100%',
                    height: 200,
                    backgroundColor: '#000',
                    borderTopWidth: 1,
                    borderBottomWidth: 1,
                    borderColor: '#000',
                }}>
                    <Image
                        source={{ uri: drop.image_url }}
                        style={{ width: '100%', height: '100%' }}
                        contentFit="cover"
                        transition={300}
                    />
                </View>
            )}

            {/* Content Section */}
            <View style={{ paddingHorizontal: 16, paddingVertical: 18 }}>
                <Text style={{
                    fontFamily: 'Syne-Bold', color: isJob ? '#fff' : '#000', fontSize: 22, lineHeight: 26, marginBottom: 8,
                    textTransform: 'uppercase', fontStyle: 'italic'
                }} numberOfLines={2}>{drop.title}</Text>

                {drop.description ? (
                    <Text
                        style={{ fontFamily: 'SpaceGrotesk-Bold', color: isJob ? '#888' : '#444', fontSize: 13, lineHeight: 18, marginBottom: 12, textTransform: 'uppercase' }}
                        numberOfLines={2}
                    >{drop.description}</Text>
                ) : <View style={{ marginBottom: 12 }} />}

                {/* Tags: De-boxed to a simple string */}
                {Array.isArray(drop.tags) && drop.tags.length > 0 && (
                    <View style={{ marginBottom: 18 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                            {drop.tags.slice(0, 3).map(t => t.toUpperCase()).join(' / ')}
                        </Text>
                    </View>
                )}

                {/* Footer Section - Simplified Meta */}
                <View style={{ height: 2, backgroundColor: isJob ? '#222' : '#eee', marginBottom: 14 }} />

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        {/* Type Label (No box) */}
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold', color: isJob ? '#fff' : colors.accent,
                            fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase'
                        }}>{colors.label}</Text>

                        {/* Location (No box) */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <MapPin size={12} color={isJob ? '#888' : '#666'} />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: isJob ? '#888' : '#666', fontSize: 11, textTransform: 'uppercase' }} numberOfLines={1}>
                                {locationName?.split(',')[0]}
                            </Text>
                            {distanceText && (
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 11 }}>
                                    • {distanceText}
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Time */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} color="#888" />
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, textTransform: 'uppercase' }}>
                            {formatTimeAgo(drop.scheduled_at)}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity >
    );
}
