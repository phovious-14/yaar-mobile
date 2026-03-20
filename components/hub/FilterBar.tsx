import * as Haptics from 'expo-haptics';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import Theme from '../../constants/Theme';
import { BottomSheet } from '../ui/BottomSheet';

interface FilterBarProps {
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    typeFilter: string;
    setTypeFilter: (f: string) => void;
    dateRange: string;
    setDateRange: (d: string) => void;
    paidFilter: 'all' | 'paid' | 'unpaid';
    setPaidFilter: (p: 'all' | 'paid' | 'unpaid') => void;
    hubRole: 'host' | 'seeker';
}

const TYPE_CHIPS = [
    { id: 'all', label: 'All', color: '#888' },
    { id: 'Work', label: 'Work', color: '#C1FF72' },
    { id: 'Instant', label: 'Instant', color: '#FBBF24' },
    { id: 'Hire', label: 'Job', color: '#A78BFA' },
    { id: 'Dating', label: 'Date', color: '#FB7185' },
];

const DATE_CHIPS = [
    { id: 'all', label: 'All Time' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
];

export function FilterBar({ searchQuery, setSearchQuery, typeFilter, setTypeFilter, dateRange, setDateRange, paidFilter, setPaidFilter, hubRole }: FilterBarProps) {
    const [showFilters, setShowFilters] = useState(false);

    const activeFiltersCount = (typeFilter !== 'all' ? 1 : 0) + (dateRange !== 'all' ? 1 : 0) + (paidFilter !== 'all' ? 1 : 0);

    return (
        <View style={{ marginBottom: Theme.spacing[4] }}>
            {/* Minimal Trigger Button */}
            <TouchableOpacity
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowFilters(true);
                }}
                style={{
                    backgroundColor: '#1A1A1A', paddingHorizontal: Theme.spacing[4], paddingVertical: Theme.spacing[3], borderRadius: Theme.radius.md,
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    borderWidth: 1, borderColor: Theme.colors.border.default
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2.5] }}>
                    <Search size={16} color={Theme.colors.text.dim} />
                    <Text style={{ fontFamily: Theme.typography.fontFamily.outfit, color: searchQuery ? Theme.colors.text.primary : Theme.colors.text.dim, fontSize: Theme.typography.fontSize.base }}>
                        {searchQuery || "Search & Filter..."}
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2] }}>
                    {activeFiltersCount > 0 && (
                        <View style={{ backgroundColor: '#FF5733', width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, color: '#000', fontSize: 10 }}>{activeFiltersCount}</Text>
                        </View>
                    )}
                    <SlidersHorizontal size={16} color={Theme.colors.text.dim} />
                </View>
            </TouchableOpacity>

            {/* Bottom Sheet containing ALL controls */}
            <BottomSheet isVisible={showFilters} onClose={() => setShowFilters(false)} title="Search & Filters">
                <View style={{ gap: Theme.spacing[6], marginTop: Theme.spacing[2.5] }}>
                    {/* Search Input inside Sheet */}
                    <View style={{ backgroundColor: Theme.colors.card, borderRadius: Theme.radius.md, paddingHorizontal: Theme.spacing[3], borderWidth: 1, borderColor: Theme.colors.border.default, height: 48, flexDirection: 'row', alignItems: 'center' }}>
                        <Search size={16} color={Theme.colors.text.dim} />
                        <TextInput
                            placeholder="Type to search..."
                            placeholderTextColor={Theme.colors.text.dim}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            style={{ flex: 1, color: Theme.colors.text.primary, fontFamily: Theme.typography.fontFamily.outfit, fontSize: 15, marginLeft: Theme.spacing[2.5] }}
                            autoFocus={false} // Avoid keyboard jumping immediately if preferred
                        />
                        {searchQuery.length > 0 && <TouchableOpacity onPress={() => setSearchQuery('')}><X size={16} color={Theme.colors.text.dim} /></TouchableOpacity>}
                    </View>

                    {/* Category Filters */}
                    <View>
                        <Text style={{ fontFamily: Theme.typography.fontFamily.syne, color: Theme.colors.text.muted, fontSize: 12, textTransform: 'uppercase', marginBottom: Theme.spacing[3], letterSpacing: 1 }}>Category</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Theme.spacing[2] }}>
                            {TYPE_CHIPS.map(chip => (
                                <TouchableOpacity
                                    key={chip.id}
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        setTypeFilter(chip.id);
                                    }}
                                    style={{
                                        paddingHorizontal: Theme.spacing[3.5], paddingVertical: Theme.spacing[2.5], borderRadius: Theme.radius.sm,
                                        backgroundColor: typeFilter === chip.id ? `${chip.color}15` : 'rgba(255,255,255,0.02)',
                                        borderWidth: 1, borderColor: typeFilter === chip.id ? `${chip.color}40` : Theme.colors.border.subtle,
                                    }}
                                >
                                    <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, fontSize: 11, color: typeFilter === chip.id ? chip.color : Theme.colors.text.muted, textTransform: 'uppercase' }}>{chip.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Timeline */}
                    <View>
                        <Text style={{ fontFamily: Theme.typography.fontFamily.syne, color: Theme.colors.text.muted, fontSize: 12, textTransform: 'uppercase', marginBottom: Theme.spacing[3], letterSpacing: 1 }}>Timeline</Text>
                        <View style={{ flexDirection: 'row', gap: Theme.spacing[2.5], flexWrap: 'wrap' }}>
                            {DATE_CHIPS.map(chip => (
                                <TouchableOpacity
                                    key={chip.id}
                                    onPress={() => setDateRange(chip.id)}
                                    style={{
                                        paddingHorizontal: Theme.spacing[4], paddingVertical: Theme.spacing[2.5], borderRadius: Theme.radius.sm,
                                        backgroundColor: dateRange === chip.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                                        borderWidth: 1, borderColor: dateRange === chip.id ? 'rgba(255,255,255,0.25)' : Theme.colors.border.subtle
                                    }}
                                >
                                    <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, fontSize: 13, color: dateRange === chip.id ? Theme.colors.text.primary : Theme.colors.text.dim }}>{chip.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Paid Status (Host Only) */}
                    {hubRole === 'host' && (
                        <View>
                            <Text style={{ fontFamily: Theme.typography.fontFamily.syne, color: Theme.colors.text.muted, fontSize: 12, textTransform: 'uppercase', marginBottom: Theme.spacing[3], letterSpacing: 1 }}>Payment Status</Text>
                            <View style={{ flexDirection: 'row', gap: Theme.spacing[2.5] }}>
                                {(['all', 'paid', 'unpaid'] as const).map(p => (
                                    <TouchableOpacity
                                        key={p}
                                        onPress={() => setPaidFilter(p)}
                                        style={{
                                            paddingHorizontal: Theme.spacing[4], paddingVertical: Theme.spacing[2.5], borderRadius: Theme.radius.sm,
                                            backgroundColor: paidFilter === p ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.03)',
                                            borderWidth: 1, borderColor: paidFilter === p ? 'rgba(34,197,94,0.4)' : Theme.colors.border.subtle
                                        }}
                                    >
                                        <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGrotesk, fontSize: 13, color: paidFilter === p ? '#22C55E' : Theme.colors.text.dim, textTransform: 'uppercase' }}>{p}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}
                </View>
            </BottomSheet>
        </View>
    );
}
