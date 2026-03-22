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
    { id: 'all', label: 'All', color: '#ddd' },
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
            {/* Hardened Trigger Button */}
            <TouchableOpacity
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowFilters(true);
                }}
                style={{
                    backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 0,
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    borderWidth: 2, borderColor: '#000'
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Search size={18} color="#000" />
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: searchQuery ? '#000' : '#888', fontSize: 13, textTransform: 'uppercase' }}>
                        {searchQuery || "SEARCH_AND_FILTER"}
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    {activeFiltersCount > 0 && (
                        <View style={{ backgroundColor: '#FF5733', width: 22, height: 22, borderRadius: 0, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#000' }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10 }}>{activeFiltersCount}</Text>
                        </View>
                    )}
                    <SlidersHorizontal size={18} color="#000" />
                </View>
            </TouchableOpacity>

            {/* Bottom Sheet containing ALL controls */}
            <BottomSheet isVisible={showFilters} onClose={() => setShowFilters(false)} title="Mission Filters">
                <View style={{ gap: 24, marginTop: 10 }}>
                    {/* Search Input inside Sheet: Hardened */}
                    <View style={{ backgroundColor: '#fff', borderRadius: 0, paddingHorizontal: 12, borderWidth: 2, borderColor: '#000', height: 52, flexDirection: 'row', alignItems: 'center' }}>
                        <Search size={18} color="#000" />
                        <TextInput
                            placeholder="TYPE_TO_SEARCH"
                            placeholderTextColor="#888"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            style={{ flex: 1, color: '#000', fontFamily: 'SpaceGrotesk-Bold', fontSize: 14, marginLeft: 10, textTransform: 'uppercase' }}
                            autoFocus={false}
                        />
                        {searchQuery.length > 0 && <TouchableOpacity onPress={() => setSearchQuery('')}><X size={18} color="#000" /></TouchableOpacity>}
                    </View>

                    {/* Category Filters */}
                    <View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>FILTER_BY_TYPE</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                            {TYPE_CHIPS.map(chip => (
                                <TouchableOpacity
                                    key={chip.id}
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        setTypeFilter(chip.id);
                                    }}
                                    style={{
                                        paddingHorizontal: 14, paddingVertical: 10, borderRadius: 0,
                                        backgroundColor: typeFilter === chip.id ? (chip.id === 'all' ? '#000' : chip.color) : '#fff',
                                        borderWidth: 1, borderColor: '#000',
                                    }}
                                >
                                    <Text style={{ 
                                        fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, 
                                        color: typeFilter === chip.id ? (chip.id === 'all' ? '#fff' : '#000') : '#888', 
                                        textTransform: 'uppercase', letterSpacing: 0.5 
                                    }}>
                                        {chip.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Timeline */}
                    <View>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>TIME_HORIZON</Text>
                        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                            {DATE_CHIPS.map(chip => (
                                <TouchableOpacity
                                    key={chip.id}
                                    onPress={() => setDateRange(chip.id)}
                                    style={{
                                        paddingHorizontal: 16, paddingVertical: 10, borderRadius: 0,
                                        backgroundColor: dateRange === chip.id ? '#000' : '#fff',
                                        borderWidth: 2, borderColor: '#000'
                                    }}
                                >
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, color: dateRange === chip.id ? '#fff' : '#000', textTransform: 'uppercase' }}>{chip.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Paid Status (Host Only) */}
                    {hubRole === 'host' && (
                        <View>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>SETTLEMENT_STATUS</Text>
                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                {(['all', 'paid', 'unpaid'] as const).map(p => (
                                    <TouchableOpacity
                                        key={p}
                                        onPress={() => setPaidFilter(p)}
                                        style={{
                                            paddingHorizontal: 16, paddingVertical: 10, borderRadius: 0,
                                            backgroundColor: paidFilter === p ? '#FF5733' : '#fff',
                                            borderWidth: 2, borderColor: '#000'
                                        }}
                                    >
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, color: '#000', textTransform: 'uppercase' }}>{p}</Text>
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
