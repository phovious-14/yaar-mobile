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
                borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#F3F4F6',
            }}
        >
            <View style={{ width: 4, height: 32, backgroundColor: colors.accent, borderRadius: 4 }} />
            <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 10, letterSpacing: 0.5 }}>{colors.label}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, textTransform: 'capitalize' }}>{drop.status}</Text>
                </View>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 15 }} numberOfLines={1}>{drop.title}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', paddingRight: 8 }}>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>₹{drop.bounty?.toLocaleString('en-IN')}</Text>
            </View>
            <ChevronRight size={16} color="#9CA3AF" />
        </TouchableOpacity>
    );
}

// ─── Mini Application Item: Simplified for List ─────────────────
function MiniAppItem({ application, onPress, isLast }: { application: Application; onPress: () => void; isLast?: boolean }) {
    const drop = application.drop;
    if (!drop) return null;
    const colors = TYPE_COLORS[drop.type] || TYPE_COLORS['Work'];
    const statusColor = application.status === 'accepted' ? '#4ade80' : '#111';

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            style={{
                backgroundColor: '#fff', padding: 16,
                flexDirection: 'row', alignItems: 'center', gap: 12,
                borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#F3F4F6',
            }}
        >
            <View style={{ width: 4, height: 32, backgroundColor: statusColor, borderRadius: 4 }} />
            <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: colors.accent, fontSize: 10, letterSpacing: 0.5 }}>{colors.label}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: statusColor, fontSize: 10, textTransform: 'capitalize' }}>{application.status}</Text>
                </View>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 15 }} numberOfLines={1}>{drop.title}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', paddingRight: 8 }}>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>₹{(drop.bounty || 0).toLocaleString('en-IN')}</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 9 }}>BOUNTY</Text>
            </View>
            <ChevronRight size={16} color="#9CA3AF" />
        </TouchableOpacity>
    );
}

// ─── Props ─────────────────
interface HubLayoutEngineProps {
    hubRole: 'host' | 'seeker' | 'shop';
    onRoleChange: (role: 'host' | 'seeker' | 'shop') => void;
    hostStats: any;
    seekerStats: any;
    shopStats?: any;
    isBusiness?: boolean;
    onViewActivity: () => void;
    // Data for preview
    drops: Drop[];
    applications: Application[];
    shopLeads?: Drop[];
    isLoading: boolean;
}

export function HubLayoutEngine({
    hubRole, onRoleChange, hostStats, seekerStats, shopStats, isBusiness,
    onViewActivity, drops, applications, shopLeads = [], isLoading,
}: HubLayoutEngineProps) {
    const router = useRouter();
    // Show up to 3 recent items
    const recentDrops = drops.slice(0, 3);
    const recentApps = applications.slice(0, 3);
    const recentShopLeads = shopLeads.slice(0, 3);

    return (
        <View style={{ flex: 1 }}>
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                <HubHeader />
                <View style={{ marginBottom: 16 }}>
                    <RoleSelector hubRole={hubRole} onRoleChange={onRoleChange} isBusiness={isBusiness} />
                </View>
                {hubRole !== 'shop' && (
                    <View style={{ marginBottom: 24 }}>
                        <StatsRow hubRole={hubRole} hostStats={hostStats} seekerStats={seekerStats} />
                    </View>
                )}

                {/* Recent Items Preview */}
                <View style={{ marginBottom: 24 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }}>
                            {hubRole === 'host' ? 'Recent Missions' : hubRole === 'shop' ? 'Inbound Local Leads' : 'Recent Applications'}
                        </Text>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                onViewActivity();
                            }}
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#111', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 }}
                        >
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 11 }}>View All</Text>
                            <ChevronRight size={12} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <View style={{ 
                        shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 4,
                        borderRadius: 16, backgroundColor: '#fff'
                    }}>
                        <View style={{ borderRadius: 16, overflow: 'hidden' }}>
                            {/* Inner content */}
                            {isLoading ? (
                                <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                                    <ActivityIndicator size="small" color="#FF5733" />
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 8, marginTop: 12, textTransform: 'uppercase' }}>SYNCING_MISSION_LOG</Text>
                                </View>
                            ) : hubRole === 'shop' ? (
                                recentShopLeads.length > 0 ? (
                                    recentShopLeads.map((drop, idx) => (
                                        <MiniDropItem
                                            key={drop.id}
                                            drop={drop}
                                            onPress={() => router.push(`/drop/${drop.id}` as any)}
                                            isLast={idx === recentShopLeads.length - 1}
                                        />
                                    ))
                                ) : (
                                    <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 10, textTransform: 'uppercase' }}>NO_LOCAL_LEADS_MATCHING_CATALOG</Text>
                                    </View>
                                )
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
                </View>
            </ScrollView>
        </View>
    );
}
