import React from 'react';
import { ScrollView, View } from 'react-native';
import { FilterBar } from './FilterBar';
import { HubHeader } from './HubHeader';
import { RoleSelector } from './RoleSelector';
import { StatsRow } from './StatsRow';

interface HubLayoutEngineProps {
    renderContent: () => React.ReactNode;
    hubRole: 'host' | 'seeker';
    onRoleChange: (role: 'host' | 'seeker') => void;
    hostStats: any;
    seekerStats: any;
    filterProps: any;
}

export function HubLayoutEngine({ renderContent, hubRole, onRoleChange, hostStats, seekerStats, filterProps }: HubLayoutEngineProps) {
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

                {/* Filter Trigger acts as section header for content */}
                <FilterBar {...filterProps} hubRole={hubRole} />

                <View style={{ flex: 1 }}>
                    {renderContent()}
                </View>
            </ScrollView>
        </View>
    );
}
