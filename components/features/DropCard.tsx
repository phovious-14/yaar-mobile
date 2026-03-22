
import { Image } from 'expo-image';
import { Clock, MapPin } from 'lucide-react-native';
import * as React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Theme from '../../constants/Theme';
import { formatScheduled } from '../../lib/date-utils';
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
    Work: { accent: '#C1FF72', bg: 'rgba(193,255,114,0.08)', border: 'rgba(193,255,114,0.3)', label: 'WORK' },
    Instant: { accent: '#FBBF24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.3)', label: 'INSTANT' },
    Hire: { accent: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.3)', label: 'JOB' },
    Dating: { accent: '#FB7185', bg: 'rgba(251,113,133,0.08)', border: 'rgba(251,113,133,0.3)', label: 'DATE' },
};

const BOUNTY_LABELS: Record<string, string> = {
    Hire: 'Salary',
    Dating: 'Treat',
    Work: 'Bounty',
    Instant: 'Bounty',
};

export function DropCard({ drop, userLocation, onPress }: DropCardProps) {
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
                marginBottom: 8, // Very tight margin
                borderRadius: Theme.radius.lg, // slightly less rounded to save space
                overflow: 'hidden',
                backgroundColor: Theme.colors.card,
                borderWidth: 1,
                borderColor: drop.type === 'Hire' ? 'rgba(167,139,250,0.35)' : Theme.colors.border.default,
            }}
        >
            {/* Header Section */}
            <View style={{
                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6 // Extremely tight paddings
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{
                        width: 30, height: 30, borderRadius: Theme.radius.md, // much smaller avatar wrapper
                        backgroundColor: colors.bg,
                        borderWidth: 1, borderColor: colors.border,
                        alignItems: 'center', justifyContent: 'center',
                        overflow: 'hidden',
                    }}>
                        <Image source={{ uri: hostAvatar }} style={{ width: 24, height: 24, borderRadius: Theme.radius.sm }} contentFit="cover" />
                    </View>
                    <View>
                        <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: '#fff', fontSize: 13 }}>{hostName}</Text>
                        {hostReputation != null && (
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: '#ccc', fontSize: 10, marginTop: 1 }}>
                                ★ {hostReputation} Rep
                            </Text>
                        )}
                    </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{
                        fontFamily: Theme.typography.fontFamily.spaceGrotesk,
                        color: '#ccc', // brighter dim color
                        fontSize: 8, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 1,
                    }}>{BOUNTY_LABELS[drop.type] || 'Bounty'}</Text>
                    <Text style={{
                        fontFamily: Theme.typography.fontFamily.spaceGroteskBold,
                        color: colors.accent,
                        fontSize: 18, // slightly smaller max bounty text
                    }}>₹{(drop.bounty || 0).toLocaleString()}</Text>
                </View>
            </View>

            {/* Drop Image (Full Width) */}
            {drop.image_url && (
                <View style={{
                    width: '100%',
                    height: 140, // very tight image
                    backgroundColor: 'rgba(255,255,255,0.02)',
                }}>
                    <Image
                        source={{ uri: drop.image_url }}
                        style={{ width: '100%', height: '100%' }}
                        contentFit="cover"
                        transition={500}
                    />
                </View>
            )}

            {/* Content Section */}
            <View style={{ paddingHorizontal: 12, paddingVertical: 10 }}>
                <Text style={{
                    fontFamily: Theme.typography.fontFamily.syne, color: '#fff', fontSize: 16, lineHeight: 20, marginBottom: 4,
                }} numberOfLines={1}>{drop.title}</Text>

                {drop.description ? (
                    <Text
                        style={{ fontFamily: Theme.typography.fontFamily.outfit, color: '#ddd', fontSize: 12, lineHeight: 16, marginBottom: 8 }}
                        numberOfLines={2}
                    >{drop.description}</Text>
                ) : <View style={{ marginBottom: 2 }} />}

                {/* Tags */}
                {Array.isArray(drop.tags) && drop.tags.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
                        {drop.tags.slice(0, 3).map((tag) => (
                            <View key={tag} style={{
                                paddingHorizontal: 6, paddingVertical: 2, borderRadius: Theme.radius.xs,
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                borderWidth: 1, borderColor: Theme.colors.border.default,
                            }}>
                                <Text style={{
                                    fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: '#ccc',
                                    fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5,
                                }}>{tag}</Text>
                            </View>
                        ))}
                        {drop.tags.length > 3 && (
                            <Text style={{ fontFamily: Theme.typography.fontFamily.outfit, color: '#ccc', fontSize: 9, alignSelf: 'center' }}>
                                +{drop.tags.length - 3}
                            </Text>
                        )}
                    </View>
                )}

                {/* Footer Section - Divider */}
                <View style={{ height: 1, backgroundColor: Theme.colors.border.subtle, marginBottom: 8 }} />

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {/* Type Badge */}
                        <View style={{
                            paddingHorizontal: 6, paddingVertical: 2, borderRadius: Theme.radius.sm,
                            backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                        }}>
                            <Text style={{
                                fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: colors.accent,
                                fontSize: 8, letterSpacing: 1,
                            }}>{colors.label}</Text>
                        </View>

                        {/* Location + Time */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                                <MapPin size={10} color="#ccc" />
                                <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: '#ccc', fontSize: 10 }} numberOfLines={1}>
                                    {locationName?.split(',')[0]}
                                </Text>
                            </View>
                            {distanceText && (
                                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: colors.accent, fontSize: 10 }}>
                                    {distanceText}
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Time */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                        <Clock size={10} color="#ccc" />
                        <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: '#ccc', fontSize: 10 }}>
                            {formatScheduled(drop.scheduled_at)}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity >
    );
}

