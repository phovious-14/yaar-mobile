import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HostDropManager } from '../../components/features/HostDropManager';
import { SeekerDashboard } from '../../components/features/SeekerDashboard';
import { FilterBar } from '../../components/hub/FilterBar';
import Theme from '../../constants/Theme';

export default function HubActivityScreen() {
    const router = useRouter();
    const { role } = useLocalSearchParams<{ role: string }>();
    const hubRole = (role === 'seeker' ? 'seeker' : 'host') as 'host' | 'seeker';

    // ─── Filter State ─────────────────
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [dateRange, setDateRange] = useState('all');
    const [paidFilter, setPaidFilter] = useState<'all' | 'paid' | 'unpaid'>('all');

    // Stats (needed by child components but not displayed here)
    const [hostStats, setHostStats] = useState({ posted: 0, earned: 0, escrow: 0 });
    const [seekerStats, setSeekerStats] = useState({ applied: 0, earned: 0, pending: 0 });

    const roleConfig = hubRole === 'host'
        ? { label: 'Host Activity', accent: '#FF5733', bg: 'rgba(255,87,51,0.08)' }
        : { label: 'Seeker Activity', accent: '#C1FF72', bg: 'rgba(193,255,114,0.08)' };

    const renderContent = () => {
        return hubRole === 'host'
            ? <HostDropManager
                searchQuery={searchQuery}
                typeFilter={typeFilter}
                dateRange={dateRange}
                paidFilter={paidFilter}
                onStatsUpdate={setHostStats}
            />
            : <SeekerDashboard
                searchQuery={searchQuery}
                typeFilter={typeFilter}
                dateRange={dateRange}
                paidFilter={paidFilter}
                onStatsUpdate={setSeekerStats}
            />;
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Header */}
                <View style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    paddingHorizontal: Theme.spacing[5], paddingVertical: Theme.spacing[3.5],
                    borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[3] }}>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                router.back();
                            }}
                            style={{
                                width: 36, height: 36, borderRadius: Theme.radius.sm,
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                alignItems: 'center', justifyContent: 'center',
                                borderWidth: 1, borderColor: Theme.colors.border.default,
                            }}
                        >
                            <ArrowLeft size={18} color={Theme.colors.text.primary} />
                        </TouchableOpacity>
                        <View>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.syne, color: Theme.colors.text.primary, fontSize: Theme.typography.fontSize.lg }}>
                                {roleConfig.label}
                            </Text>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, color: Theme.colors.text.dim, fontSize: 11 }}>
                                Manage your {hubRole === 'host' ? 'drops' : 'applications'}
                            </Text>
                        </View>
                    </View>
                    <View style={{
                        paddingHorizontal: Theme.spacing[2], paddingVertical: Theme.spacing[1], borderRadius: Theme.radius.sm,
                        backgroundColor: roleConfig.bg,
                        borderWidth: 1, borderColor: `${roleConfig.accent}30`,
                    }}>
                        <Text style={{
                            fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: roleConfig.accent,
                            fontSize: 9, letterSpacing: 1, textTransform: 'uppercase',
                        }}>
                            {hubRole}
                        </Text>
                    </View>
                </View>

                {/* Content */}
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: Theme.spacing[5], paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                >
                    <FilterBar
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        typeFilter={typeFilter}
                        setTypeFilter={setTypeFilter}
                        dateRange={dateRange}
                        setDateRange={setDateRange}
                        paidFilter={paidFilter}
                        setPaidFilter={setPaidFilter}
                        hubRole={hubRole}
                    />

                    <View style={{ flex: 1 }}>
                        {renderContent()}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
