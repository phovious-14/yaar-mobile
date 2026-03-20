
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
                marginBottom: Theme.spacing[5],
                borderRadius: Theme.radius.xl,
                overflow: 'hidden',
                backgroundColor: Theme.colors.card,
                borderWidth: 1,
                borderColor: drop.type === 'Hire' ? 'rgba(167,139,250,0.35)' : Theme.colors.border.default,
            }}
        >
            {/* Header Section */}
            <View style={{
                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                paddingHorizontal: Theme.spacing[4], paddingTop: Theme.spacing[4], paddingBottom: Theme.spacing[3]
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2.5] }}>
                    <View style={{
                        width: 40, height: 40, borderRadius: Theme.radius.md,
                        backgroundColor: colors.bg,
                        borderWidth: 1, borderColor: colors.border,
                        alignItems: 'center', justifyContent: 'center',
                        overflow: 'hidden',
                    }}>
                        <Image source={{ uri: hostAvatar }} style={{ width: 32, height: 32, borderRadius: Theme.radius.sm }} contentFit="cover" />
                    </View>
                    <View>
                        <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.primary, fontSize: Theme.typography.fontSize.sm }}>{hostName}</Text>
                        {hostReputation != null && (
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: Theme.colors.text.dim, fontSize: Theme.typography.fontSize.xs, marginTop: Theme.spacing[0.5] }}>
                                ★ {hostReputation} Rep
                            </Text>
                        )}
                    </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{
                        fontFamily: Theme.typography.fontFamily.spaceGrotesk,
                        color: Theme.colors.text.dim,
                        fontSize: 9, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Theme.spacing[0.5],
                    }}>{BOUNTY_LABELS[drop.type] || 'Bounty'}</Text>
                    <Text style={{
                        fontFamily: Theme.typography.fontFamily.spaceGroteskBold,
                        color: colors.accent,
                        fontSize: Theme.typography.fontSize['2xl'],
                    }}>₹{(drop.bounty ? drop.bounty * 0.8 : 0).toLocaleString()}</Text>
                </View>
            </View>

            {/* Drop Image (Full Width) */}
            {drop.image_url && (
                <View style={{
                    width: '100%',
                    height: 200,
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
            <View style={{ padding: Theme.spacing[4] }}>
                <Text style={{
                    fontFamily: Theme.typography.fontFamily.syne, color: Theme.colors.text.primary, fontSize: Theme.typography.fontSize.xl, lineHeight: 24, marginBottom: Theme.spacing[1.5],
                }}>{drop.title}</Text>

                {drop.description ? (
                    <Text
                        style={{ fontFamily: Theme.typography.fontFamily.outfit, color: Theme.colors.text.secondary, fontSize: Theme.typography.fontSize.base, lineHeight: 19, marginBottom: Theme.spacing[3.5] || 14 }}
                        numberOfLines={2}
                    >{drop.description}</Text>
                ) : <View style={{ marginBottom: Theme.spacing[2.5] }} />}

                {/* Tags */}
                {Array.isArray(drop.tags) && drop.tags.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Theme.spacing[1.5], marginBottom: Theme.spacing[4] }}>
                        {drop.tags.slice(0, 3).map((tag) => (
                            <View key={tag} style={{
                                paddingHorizontal: Theme.spacing[2], paddingVertical: Theme.spacing[1], borderRadius: Theme.radius.xs,
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                borderWidth: 1, borderColor: Theme.colors.border.default,
                            }}>
                                <Text style={{
                                    fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: Theme.colors.text.muted,
                                    fontSize: Theme.typography.fontSize.xs, textTransform: 'uppercase', letterSpacing: 0.5,
                                }}>{tag}</Text>
                            </View>
                        ))}
                        {drop.tags.length > 3 && (
                            <Text style={{ fontFamily: Theme.typography.fontFamily.outfit, color: Theme.colors.text.dim, fontSize: Theme.typography.fontSize.xs, alignSelf: 'center' }}>
                                +{drop.tags.length - 3}
                            </Text>
                        )}
                    </View>
                )}

                {/* Footer Section - Divider */}
                <View style={{ height: 1, backgroundColor: Theme.colors.border.subtle, marginBottom: Theme.spacing[3] }} />

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2.5] }}>
                        {/* Type Badge */}
                        <View style={{
                            paddingHorizontal: Theme.spacing[2], paddingVertical: Theme.spacing[0.5], borderRadius: Theme.radius.sm,
                            backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                        }}>
                            <Text style={{
                                fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: colors.accent,
                                fontSize: 9, letterSpacing: 1,
                            }}>{colors.label}</Text>
                        </View>

                        {/* Location + Time */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2] }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1] }}>
                                <MapPin size={11} color={Theme.colors.text.muted} />
                                <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.muted, fontSize: 11 }} numberOfLines={1}>
                                    {locationName?.split(',')[0]}
                                </Text>
                            </View>
                            {distanceText && (
                                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: colors.accent, fontSize: 11 }}>
                                    {distanceText}
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Time */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1] }}>
                        <Clock size={11} color={Theme.colors.text.dim} />
                        <Text style={{ fontFamily: Theme.typography.fontFamily.outfitMedium, color: Theme.colors.text.muted, fontSize: 11 }}>
                            {formatScheduled(drop.scheduled_at)}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity >
    );
}

