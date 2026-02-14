import * as Haptics from 'expo-haptics';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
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
        <View style={{ marginBottom: 16 }}>
            {/* Minimal Trigger Button */}
            <TouchableOpacity
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowFilters(true);
                }}
                style={{
                    backgroundColor: '#1A1A1A', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14,
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)'
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Search size={16} color="#666" />
                    <Text style={{ fontFamily: 'Outfit-Regular', color: searchQuery ? '#fff' : '#666', fontSize: 14 }}>
                        {searchQuery || "Search & Filter..."}
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    {activeFiltersCount > 0 && (
                        <View style={{ backgroundColor: '#FF5733', width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10 }}>{activeFiltersCount}</Text>
                        </View>
                    )}
                    <SlidersHorizontal size={16} color="#666" />
                </View>
            </TouchableOpacity>

            {/* Bottom Sheet containing ALL controls */}
            <BottomSheet isVisible={showFilters} onClose={() => setShowFilters(false)} title="Search & Filters">
                <View style={{ gap: 24, marginTop: 10 }}>
                    {/* Search Input inside Sheet */}
                    <View style={{ backgroundColor: '#0D0D0D', borderRadius: 14, paddingHorizontal: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', height: 48, flexDirection: 'row', alignItems: 'center' }}>
                        <Search size={16} color="#555" />
                        <TextInput
                            placeholder="Type to search..."
                            placeholderTextColor="#444"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            style={{ flex: 1, color: '#fff', fontFamily: 'Outfit-Regular', fontSize: 15, marginLeft: 10 }}
                            autoFocus={false} // Avoid keyboard jumping immediately if preferred
                        />
                        {searchQuery.length > 0 && <TouchableOpacity onPress={() => setSearchQuery('')}><X size={16} color="#555" /></TouchableOpacity>}
                    </View>

                    {/* Type Filters */}
                    <View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#666', fontSize: 12, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>Category</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                            {TYPE_CHIPS.map(chip => (
                                <TouchableOpacity
                                    key={chip.id}
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        setTypeFilter(chip.id);
                                    }}
                                    style={{
                                        paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
                                        backgroundColor: typeFilter === chip.id ? `${chip.color}15` : 'rgba(255,255,255,0.02)',
                                        borderWidth: 1, borderColor: typeFilter === chip.id ? `${chip.color}30` : 'rgba(255,255,255,0.05)',
                                    }}
                                >
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, color: typeFilter === chip.id ? chip.color : '#666', textTransform: 'uppercase' }}>{chip.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Timeline */}
                    <View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#666', fontSize: 12, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>Timeline</Text>
                        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                            {DATE_CHIPS.map(chip => (
                                <TouchableOpacity
                                    key={chip.id}
                                    onPress={() => setDateRange(chip.id)}
                                    style={{
                                        paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
                                        backgroundColor: dateRange === chip.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                                        borderWidth: 1, borderColor: dateRange === chip.id ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)'
                                    }}
                                >
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Medium', fontSize: 13, color: dateRange === chip.id ? '#fff' : '#888' }}>{chip.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Paid Status (Host Only) */}
                    {hubRole === 'host' && (
                        <View>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#666', fontSize: 12, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>Payment Status</Text>
                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                {(['all', 'paid', 'unpaid'] as const).map(p => (
                                    <TouchableOpacity
                                        key={p}
                                        onPress={() => setPaidFilter(p)}
                                        style={{
                                            paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
                                            backgroundColor: paidFilter === p ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.03)',
                                            borderWidth: 1, borderColor: paidFilter === p ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.06)'
                                        }}
                                    >
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Medium', fontSize: 13, color: paidFilter === p ? '#22C55E' : '#888', textTransform: 'uppercase' }}>{p}</Text>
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
