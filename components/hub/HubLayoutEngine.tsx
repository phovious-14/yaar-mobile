import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ChevronRight, ClipboardList } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Application, Drop } from '../../types';
import { HubHeader } from './HubHeader';
import { RoleSelector } from './RoleSelector';
import { StatsRow } from './StatsRow';

// ─── Type Colors ─────────────────
const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#C1FF72', bg: 'rgba(193,255,114,0.08)', border: 'rgba(193,255,114,0.2)', label: 'WORK' },
    Instant: { accent: '#FBBF24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', label: 'INSTANT' },
    Hire: { accent: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)', label: 'JOB' },
    Dating: { accent: '#FB7185', bg: 'rgba(251,113,133,0.08)', border: 'rgba(251,113,133,0.2)', label: 'DATE' },
};

// ─── Mini Drop Card ─────────────────
function MiniDropCard({ drop, onPress }: { drop: Drop; onPress: () => void }) {
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            style={{
                backgroundColor: '#0D0D0D', borderRadius: 14, padding: 12,
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                flexDirection: 'row', alignItems: 'center', gap: 10,
                marginBottom: 8,
            }}
        >
            {/* Color accent bar */}
            <View style={{
                width: 3, height: 36, borderRadius: 2,
                backgroundColor: colors.accent, opacity: drop.status === 'open' ? 0.8 : 0.3,
            }} />
            <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <View style={{
                        paddingHorizontal: 4, paddingVertical: 1, borderRadius: 3,
                        backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                    }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 7, letterSpacing: 0.5 }}>{colors.label}</Text>
                    </View>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.2)', fontSize: 8, textTransform: 'uppercase' }}>{drop.status}</Text>
                </View>
                <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 13 }} numberOfLines={1}>{drop.title}</Text>
            </View>
            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 15 }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
            <ChevronRight size={14} color="rgba(255,255,255,0.15)" />
        </TouchableOpacity>
    );
}

// ─── Mini Application Card ─────────────────
function MiniAppCard({ application, onPress }: { application: Application; onPress: () => void }) {
    const drop = application.drop;
    if (!drop) return null;
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const statusColor = application.status === 'accepted' ? '#22c55e' : application.status === 'rejected' ? '#ef4444' : '#FBBF24';

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            style={{
                backgroundColor: '#0D0D0D', borderRadius: 14, padding: 12,
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                flexDirection: 'row', alignItems: 'center', gap: 10,
                marginBottom: 8,
            }}
        >
            <View style={{
                width: 3, height: 36, borderRadius: 2,
                backgroundColor: statusColor, opacity: 0.7,
            }} />
            <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <View style={{
                        paddingHorizontal: 4, paddingVertical: 1, borderRadius: 3,
                        backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
                    }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 7, letterSpacing: 0.5 }}>{colors.label}</Text>
                    </View>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: statusColor, fontSize: 8, textTransform: 'uppercase' }}>{application.status}</Text>
                </View>
                <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 13 }} numberOfLines={1}>{drop.title}</Text>
            </View>
            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 15 }}>₹{(drop.bounty * 0.8)?.toLocaleString('en-IN')}</Text>
            <ChevronRight size={14} color="rgba(255,255,255,0.15)" />
        </TouchableOpacity>
    );
}

// ─── Props ─────────────────
interface HubLayoutEngineProps {
    hubRole: 'host' | 'seeker';
    onRoleChange: (role: 'host' | 'seeker') => void;
    hostStats: any;
    seekerStats: any;
    onViewActivity: () => void;
    // Data for preview
    drops: Drop[];
    applications: Application[];
    isLoading: boolean;
}

export function HubLayoutEngine({
    hubRole, onRoleChange, hostStats, seekerStats,
    onViewActivity, drops, applications, isLoading,
}: HubLayoutEngineProps) {
    const router = useRouter();

    const roleConfig = hubRole === 'host'
        ? { label: 'Host Activity', desc: 'Manage your drops, view applicants & track earnings', accent: '#FF5733', bg: 'rgba(255,87,51,0.06)', border: 'rgba(255,87,51,0.15)', iconBg: 'rgba(255,87,51,0.12)' }
        : { label: 'Seeker Activity', desc: 'Track applications, view accepted missions & earnings', accent: '#C1FF72', bg: 'rgba(193,255,114,0.06)', border: 'rgba(193,255,114,0.15)', iconBg: 'rgba(193,255,114,0.12)' };

    // Show up to 3 recent items
    const recentDrops = drops.slice(0, 3);
    const recentApps = applications.slice(0, 3);

    return (
        <View style={{ flex: 1 }}>
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                <HubHeader />
                <View style={{ marginBottom: 16 }}>
                    <RoleSelector hubRole={hubRole} onRoleChange={onRoleChange} />
                </View>
                <View style={{ marginBottom: 20 }}>
                    <StatsRow hubRole={hubRole} hostStats={hostStats} seekerStats={seekerStats} />
                </View>

                {/* Recent Items Preview */}
                <View style={{ marginBottom: 16 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 15 }}>
                            {hubRole === 'host' ? 'Recent Drops' : 'Recent Applications'}
                        </Text>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                onViewActivity();
                            }}
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                        >
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: roleConfig.accent, fontSize: 10, letterSpacing: 0.5 }}>VIEW ALL</Text>
                            <ChevronRight size={12} color={roleConfig.accent} />
                        </TouchableOpacity>
                    </View>

                    {isLoading ? (
                        <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color={roleConfig.accent} />
                        </View>
                    ) : hubRole === 'host' ? (
                        recentDrops.length > 0 ? (
                            recentDrops.map(drop => (
                                <MiniDropCard
                                    key={drop.id}
                                    drop={drop}
                                    onPress={() => router.push(`/drop/${drop.id}` as any)}
                                />
                            ))
                        ) : (
                            <View style={{
                                paddingVertical: 24, alignItems: 'center',
                                backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 14,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
                            }}>
                                <Text style={{ fontFamily: 'Outfit-Regular', color: '#444', fontSize: 12 }}>No drops yet</Text>
                            </View>
                        )
                    ) : (
                        recentApps.length > 0 ? (
                            recentApps.map(app => (
                                <MiniAppCard
                                    key={app.id}
                                    application={app}
                                    onPress={() => router.push(`/drop/${app.drop_id}` as any)}
                                />
                            ))
                        ) : (
                            <View style={{
                                paddingVertical: 24, alignItems: 'center',
                                backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 14,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
                            }}>
                                <Text style={{ fontFamily: 'Outfit-Regular', color: '#444', fontSize: 12 }}>No applications yet</Text>
                            </View>
                        )
                    )}
                </View>

                {/* Activity Navigation Card */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        onViewActivity();
                    }}
                    style={{
                        backgroundColor: roleConfig.bg,
                        borderRadius: 20, padding: 18,
                        borderWidth: 1, borderColor: roleConfig.border,
                        flexDirection: 'row', alignItems: 'center',
                    }}
                >
                    <View style={{
                        width: 44, height: 44, borderRadius: 14,
                        backgroundColor: roleConfig.iconBg,
                        alignItems: 'center', justifyContent: 'center',
                        marginRight: 14,
                    }}>
                        <ClipboardList size={22} color={roleConfig.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 16, marginBottom: 2 }}>
                            {roleConfig.label}
                        </Text>
                        <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.35)', fontSize: 12, lineHeight: 16 }}>
                            {roleConfig.desc}
                        </Text>
                    </View>
                    <View style={{
                        width: 32, height: 32, borderRadius: 10,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        alignItems: 'center', justifyContent: 'center',
                    }}>
                        <ChevronRight size={16} color={roleConfig.accent} />
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}
