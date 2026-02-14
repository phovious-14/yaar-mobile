import { Clock, MapPin } from 'lucide-react-native';
import * as React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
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
    Work: { accent: '#C1FF72', bg: 'rgba(193,255,114,0.08)', border: 'rgba(193,255,114,0.2)', label: 'WORK' },
    Instant: { accent: '#FBBF24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', label: 'INSTANT' },
    Hire: { accent: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)', label: 'JOB' },
    Dating: { accent: '#FB7185', bg: 'rgba(251,113,133,0.08)', border: 'rgba(251,113,133,0.2)', label: 'DATE' },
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
            activeOpacity={0.85}
            onPress={onPress}
            style={{
                marginBottom: 14,
                borderRadius: 18,
                overflow: 'hidden',
                backgroundColor: '#0D0D0D',
                borderWidth: 1,
                borderColor: drop.type === 'Hire' ? 'rgba(167,139,250,0.25)' : 'rgba(255,255,255,0.06)',
            }}
        >
            {/* Accent top line */}
            <View style={{ height: 2.5, backgroundColor: colors.accent, opacity: 0.6 }} />

            <View style={{ padding: 16 }}>

                {/* Row 1: Host + Bounty */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        <View style={{
                            width: 40, height: 40, borderRadius: 12,
                            backgroundColor: colors.bg,
                            borderWidth: 1, borderColor: colors.border,
                            alignItems: 'center', justifyContent: 'center',
                            overflow: 'hidden',
                        }}>
                            <Image source={{ uri: hostAvatar }} style={{ width: 32, height: 32, borderRadius: 8 }} resizeMode="cover" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 13 }}>{hostName}</Text>
                            {hostReputation != null ? (
                                <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.3)', fontSize: 10, marginTop: 1 }}>
                                    ★ {hostReputation} Rep
                                </Text>
                            ) : null}
                        </View>
                    </View>

                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Regular',
                            color: 'rgba(255,255,255,0.3)',
                            fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 1,
                        }}>{BOUNTY_LABELS[drop.type] || 'Bounty'}</Text>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold',
                            color: colors.accent,
                            fontSize: 24,
                        }}>₹{(drop.bounty ? drop.bounty * 0.8 : 0).toLocaleString()}</Text>
                    </View>
                </View>

                {/* Row 2: Title */}
                <Text style={{
                    fontFamily: 'Syne-Bold', color: '#fff', fontSize: 16, lineHeight: 22, marginBottom: 4,
                }}>{drop.title}</Text>

                {/* Row 3: Description */}
                {drop.description ? (
                    <Text
                        style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.4)', fontSize: 12.5, lineHeight: 18, marginBottom: 12 }}
                        numberOfLines={2}
                    >{drop.description}</Text>
                ) : <View style={{ marginBottom: 12 }} />}

                {/* Row 4: Tags */}
                {Array.isArray(drop.tags) && drop.tags.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                        {drop.tags.slice(0, 4).map((tag) => (
                            <View key={tag} style={{
                                paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                                backgroundColor: 'rgba(255,255,255,0.04)',
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                            }}>
                                <Text style={{
                                    fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.5)',
                                    fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5,
                                }}>{tag}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Row 5: Footer — Type + Location + Arrow */}
                <View style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.04)',
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        {/* Type badge */}
                        <View style={{
                            paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
                            backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                        }}>
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold', color: colors.accent,
                                fontSize: 9, letterSpacing: 1,
                            }}>{colors.label}</Text>
                        </View>

                        {/* Location + Distance */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                            <MapPin size={10} color="rgba(255,255,255,0.25)" />
                            <Text style={{
                                fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.25)', fontSize: 10,
                            }} numberOfLines={1}>{locationName}</Text>
                            {distanceText && (
                                <Text style={{
                                    fontFamily: 'SpaceGrotesk-Bold', color: colors.accent,
                                    fontSize: 10, marginLeft: 2,
                                }}>• {distanceText}</Text>
                            )}
                        </View>

                        {/* Scheduled Time */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: 4 }}>
                            <Clock size={10} color="rgba(255,255,255,0.25)" />
                            <Text style={{
                                fontFamily: 'Outfit-Medium', color: 'rgba(255,255,255,0.4)', fontSize: 10,
                            }}>
                                {formatScheduled(drop.scheduled_at)}
                            </Text>
                        </View>
                    </View>

                    {/* CTA Arrow */}
                    <View style={{
                        width: 30, height: 30, borderRadius: 10,
                        backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>→</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}
