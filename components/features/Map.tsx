import React, { useMemo, useEffect } from 'react';
import { StyleSheet, View, Animated, Easing, Platform } from 'react-native';
import MapView, { Circle, MapStyleElement, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Drop } from '../../types';

interface MapProps {
    drops: Drop[];
    onDropSelect: (drop: Drop) => void;
    userLocation?: { lat: number; lng: number } | null;
    selectedDropId?: string | null;
}

const mapStyle: MapStyleElement[] = [
    { elementType: "geometry", stylers: [{ color: "#000" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi", stylers: [{ visibility: "off" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#1F2937" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9CA3AF" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#374151" }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#000814" }] },
];

const getDynamicColor = (drop: Drop) => {
    // 1. Maintain Brand Logic (Ensure high contrast on dark map)
    if (drop.type === 'Instant') return '#FF5733'; // Signature Orange
    if (drop.type === 'Work') return '#F3F4F6';    // Soft White for contrast
    
    // 2. Deterministic Hashing (Vibrant Range)
    const seed = drop.dynamic_category || (drop.tags && drop.tags[0]) || 'misc';
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 80%, 65%)`; // Return consistent vibrant color
};

const HybridMarker = ({ drop, focused, onPress }: { drop: Drop; focused: boolean; onPress: () => void }) => {
    const color = getDynamicColor(drop);
    const pulseAnim = React.useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(pulseAnim, {
                toValue: 1,
                duration: 1500,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            })
        ).start();
    }, []);

    const scale = pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 4],
    });

    const opacity = pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.5, 0],
    });

    const lat = drop.location_lat ?? drop.location?.lat ?? 0;
    const lng = drop.location_lng ?? drop.location?.lng ?? 0;

    return (
        <React.Fragment>
            {/* Layer 1: The Pulsing Halo (Behind) */}
            <Marker 
                coordinate={{ latitude: lat, longitude: lng }} 
                tracksViewChanges={true}
                anchor={{ x: 0.5, y: 0.5 }} // Center-anchored pulse
                pointerEvents="none"
                zIndex={1}
            >
                <Animated.View style={{
                    width: 24, height: 24, borderRadius: 12,
                    backgroundColor: color,
                    transform: [{ scale }],
                    opacity,
                }} />
            </Marker>

            {/* Layer 2: The Native Pin (Front) */}
            <Marker 
                coordinate={{ latitude: lat, longitude: lng }} 
                onPress={onPress}
                pinColor={color} // Use dynamic color on native pin
                // Standard Native Pins are more robust on Android/iOS
                zIndex={2}
            />
        </React.Fragment>
    );
};

export const Map = ({ drops, onDropSelect, userLocation, selectedDropId }: MapProps) => {
    const initialRegion = useMemo(() => ({
        latitude: userLocation?.lat ?? 28.6139,
        longitude: userLocation?.lng ?? 77.2090,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
    }), []);

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <MapView
                provider={PROVIDER_GOOGLE}
                customMapStyle={mapStyle}
                style={StyleSheet.absoluteFill}
                showsUserLocation={true}
                initialRegion={initialRegion}
            >
                {userLocation && (
                    <Circle
                        center={{ latitude: userLocation.lat, longitude: userLocation.lng }}
                        radius={5000}
                        strokeColor="rgba(193, 255, 114, 0.2)"
                        fillColor="rgba(193, 255, 114, 0.03)"
                        strokeWidth={1}
                    />
                )}

                {(drops ?? []).map((drop) => {
                    const lat = drop.location_lat ?? drop.location?.lat;
                    const lng = drop.location_lng ?? drop.location?.lng;
                    if (lat === undefined || lng === undefined) return null;
                    return (
                        <HybridMarker 
                            key={drop.id} 
                            drop={drop} 
                            focused={selectedDropId === drop.id}
                            onPress={() => onDropSelect(drop)} 
                        />
                    );
                })}
            </MapView>
        </View>
    );
};
