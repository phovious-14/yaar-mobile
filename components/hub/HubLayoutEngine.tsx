import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ChevronRight, ClipboardList } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Theme from '../../constants/Theme';
import { Application, Drop } from '../../types';
import { HubHeader } from './HubHeader';
import { RoleSelector } from './RoleSelector';
import { StatsRow } from './StatsRow';

// ─── Type Colors (Hard Minimalist) ─────────────────
const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string; label: string }> = {
    Work: { accent: '#000', bg: '#fff', border: '#000', label: 'WORK' },
    Instant: { accent: '#FF5733', bg: '#fff', border: '#000', label: 'INSTANT' },
    Hire: { accent: '#000', bg: '#000', border: '#000', label: 'JOB' },
};

// ─── Mini Drop Item: Simplified for List ─────────────────
function MiniDropItem({ drop, onPress, isLast }: { drop: Drop; onPress: () => void; isLast?: boolean }) {
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            style={{
                backgroundColor: '#fff', padding: 16,
                flexDirection: 'row', alignItems: 'center', gap: 12,
                borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#eee',
            }}
        >
            <View style={{ width: 4, height: 32, backgroundColor: colors.accent }} />
            <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 8, letterSpacing: 1 }}>{colors.label}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 8, textTransform: 'uppercase' }}>{drop.status}</Text>
                </View>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }} numberOfLines={1}>{drop.title}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16 }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 7, textTransform: 'uppercase', marginTop: 2 }}>BOUNTY</Text>
            </View>
            <ChevronRight size={14} color="#000" />
        </TouchableOpacity>
    );
}

// ─── Mini Application Item: Simplified for List ─────────────────
function MiniAppItem({ application, onPress, isLast }: { application: Application; onPress: () => void; isLast?: boolean }) {
    const drop = application.drop;
    if (!drop) return null;
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const statusColor = application.status === 'accepted' ? '#FF5733' : '#000';

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            style={{
                backgroundColor: '#fff', padding: 16,
                flexDirection: 'row', alignItems: 'center', gap: 12,
                borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#eee',
            }}
        >
            <View style={{ width: 4, height: 32, backgroundColor: statusColor }} />
            <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 8, letterSpacing: 1 }}>{colors.label}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: statusColor, fontSize: 8, textTransform: 'uppercase' }}>{application.status}</Text>
                </View>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }} numberOfLines={1}>{drop.title}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16 }}>₹{(drop.bounty || 0).toLocaleString('en-IN')}</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 7, textTransform: 'uppercase', marginTop: 2 }}>REWARD</Text>
            </View>
            <ChevronRight size={14} color="#000" />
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
                <View style={{ marginBottom: 24 }}>
                    <StatsRow hubRole={hubRole} hostStats={hostStats} seekerStats={seekerStats} />
                </View>

                {/* Recent Items Preview */}
                <View style={{ marginBottom: 24 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 18, textTransform: 'uppercase', fontStyle: 'italic' }}>
                            {hubRole === 'host' ? 'RECENT_DROPS' : 'RECENT_APPS'}
                        </Text>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                onViewActivity();
                            }}
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#000', paddingHorizontal: 10, paddingVertical: 6 }}
                        >
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 9, letterSpacing: 1 }}>VIEW_ALL</Text>
                            <ChevronRight size={10} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <View style={{ 
                        backgroundColor: '#fff', borderWidth: 1, borderColor: '#000', 
                        borderRadius: 0, overflow: 'hidden' 
                    }}>
                        {isLoading ? (
                            <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                                <ActivityIndicator size="small" color="#FF5733" />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 8, marginTop: 12, textTransform: 'uppercase' }}>SYNCING_MISSION_LOG</Text>
                            </View>
                        ) : hubRole === 'host' ? (
                            recentDrops.length > 0 ? (
                                recentDrops.map((drop, idx) => (
                                    <MiniDropItem
                                        key={drop.id}
                                        drop={drop}
                                        onPress={() => router.push(`/drop/${drop.id}` as any)}
                                        isLast={idx === recentDrops.length - 1}
                                    />
                                ))
                            ) : (
                                <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 10, textTransform: 'uppercase' }}>NO_DROPS_RECORDED_BY_HOST</Text>
                                </View>
                            )
                        ) : (
                            recentApps.length > 0 ? (
                                recentApps.map((app, idx) => (
                                    <MiniAppItem
                                        key={app.id}
                                        application={app}
                                        onPress={() => router.push(`/drop/${app.drop_id}` as any)}
                                        isLast={idx === recentApps.length - 1}
                                    />
                                ))
                            ) : (
                                <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 10, textTransform: 'uppercase' }}>NO_MISSIONS_LOGGED_BY_SEEKER</Text>
                                </View>
                            )
                        )}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}
