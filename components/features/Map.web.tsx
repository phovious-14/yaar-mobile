import React from 'react';
import { View, Text } from 'react-native';
import { Drop } from '../../types';

interface MapProps {
    drops: Drop[];
    onDropSelect: (drop: Drop) => void;
    userLocation?: { lat: number; lng: number } | null;
}

export const Map = ({ drops, onDropSelect, userLocation }: MapProps) => {
    return (
        <View style={{ flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: '#fff' }}>Map is not supported on web.</Text>
        </View>
    );
};
