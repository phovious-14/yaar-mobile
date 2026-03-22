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
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Header: Hardened */}
                <View style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    paddingHorizontal: 20, paddingVertical: 14,
                    borderBottomWidth: 2, borderBottomColor: '#000',
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                router.back();
                            }}
                            style={{
                                width: 40, height: 40, borderRadius: 0,
                                backgroundColor: '#fff',
                                alignItems: 'center', justifyContent: 'center',
                                borderWidth: 2, borderColor: '#000',
                            }}
                        >
                            <ArrowLeft size={20} color="#000" />
                        </TouchableOpacity>
                        <View>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, textTransform: 'uppercase', fontStyle: 'italic' }}>
                                {roleConfig.label}
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase' }}>
                                Manage your {hubRole === 'host' ? 'drops' : 'applications'}
                            </Text>
                        </View>
                    </View>
                    <View style={{
                        paddingHorizontal: 8, paddingVertical: 4, borderRadius: 0,
                        backgroundColor: hubRole === 'host' ? '#FF5733' : '#000',
                        borderWidth: 2, borderColor: '#000',
                    }}>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold', color: hubRole === 'host' ? '#000' : '#fff',
                            fontSize: 10, letterSpacing: 1, textTransform: 'uppercase',
                        }}>
                            {hubRole}
                        </Text>
                    </View>
                </View>

                {/* Content */}
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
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
