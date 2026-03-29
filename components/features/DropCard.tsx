
import { Image } from 'expo-image';
import { Clock, MapPin } from 'lucide-react-native';
import * as React from 'react';
import { Text, TouchableOpacity, View, Animated, Easing } from 'react-native';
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

    // Animation values
    const fadeAnim = React.useRef(new Animated.Value(0)).current;
    const translateY = React.useRef(new Animated.Value(20)).current;

    React.useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: 0, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true })
        ]).start();
    }, []);

    // Calculate distance
    const dropLat = drop.location_lat ?? drop.location?.lat;
    const dropLng = drop.location_lng ?? drop.location?.lng;
    let distanceText: string | null = null;
    if (userLocation && dropLat != null && dropLng != null) {
        const km = getDistanceKm(userLocation.lat, userLocation.lng, dropLat, dropLng);
        distanceText = km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
    }

    return (
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY }] }}>
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={onPress}
                style={{
                    marginBottom: 16, 
                    borderRadius: 16, 
                    backgroundColor: '#fff',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.05,
                    shadowRadius: 12,
                    elevation: 3,
                    overflow: 'hidden',
                }}
            >
                {/* Header: User Info & Bounty */}
                <View style={{
                    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                    paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Image 
                        source={{ uri: hostAvatar }} 
                        style={{ 
                            width: 42, height: 42, 
                            borderRadius: 21, 
                            backgroundColor: '#F3F4F6'
                        }} 
                        contentFit="cover" 
                    />
                    <View>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 13, letterSpacing: 0.5 }}>{hostName}</Text>
                        {hostReputation != null ? (
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, marginTop: 2 }}>
                                ★ {hostReputation} Score
                            </Text>
                        ) : (
                           <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, marginTop: 2 }}>
                                New User
                            </Text> 
                        )}
                    </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{
                        fontFamily: 'SpaceGrotesk-Bold',
                        color: colors.accent,
                        fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2,
                    }}>{isJob ? 'SALARY' : 'BOUNTY'}</Text>
                    <Text style={{
                        fontFamily: 'SpaceGrotesk-Bold',
                        color: '#111',
                        fontSize: 20,
                    }}>₹{(drop.bounty || 0).toLocaleString()}</Text>
                </View>
            </View>

            {/* Drop Image (Full Width) */}
            {drop.image_url && (
                <View style={{
                    width: '100%',
                    height: 200,
                    backgroundColor: '#F9FAFB',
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
            <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
                <Text style={{
                    fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, lineHeight: 24, marginBottom: 8,
                }} numberOfLines={2}>{drop.title}</Text>

                {drop.description ? (
                    <Text
                        style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 13, lineHeight: 20, marginBottom: 16 }}
                        numberOfLines={2}
                    >{drop.description}</Text>
                ) : <View style={{ marginBottom: 16 }} />}

                {/* Skills/Tags: Styled as Soft Pills */}
                {Array.isArray(drop.skills_required || drop.tags) && (drop.skills_required || drop.tags)!.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                        {(drop.skills_required || drop.tags)!.slice(0, 3).map((t, i) => (
                            <View key={i} style={{ backgroundColor: '#F3F4F6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#4B5563', fontSize: 10, textTransform: 'capitalize' }}>
                                    {t}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Footer Section - Simplified Meta */}
                <View style={{ height: 1, backgroundColor: '#F3F4F6', marginBottom: 12 }} />

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        {/* Dynamic Category Pill */}
                        <View style={{ backgroundColor: `${colors.accent}15`, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold', color: colors.accent,
                                fontSize: 9, letterSpacing: 0.5, textTransform: 'uppercase'
                            }}>{drop.dynamic_category || colors.label}</Text>
                        </View>

                        {/* Location */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <MapPin size={12} color='#9CA3AF' />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11 }} numberOfLines={1}>
                                {locationName?.split(',')[0]}
                            </Text>
                            {distanceText && (
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 11 }}>
                                    • {distanceText}
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Time */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} color="#9CA3AF" />
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11 }}>
                            {formatTimeAgo(drop.scheduled_at)}
                        </Text>
                    </View>
                </View>
            </View>
            </TouchableOpacity >
        </Animated.View>
    );
}
