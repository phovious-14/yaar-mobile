import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, MapStyleElement, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Drop } from '../../types';



interface MapProps {
    drops: Drop[];
    onDropSelect: (drop: Drop) => void;
    userLocation?: { lat: number; lng: number } | null;
}

const PIN_COLORS: Record<string, string> = {
    Work: '#C1FF72',
    Instant: '#FBBF24',
    Hire: '#A78BFA',
    Dating: '#FB7185',
};

const mapStyle: MapStyleElement[] = [
    { elementType: "geometry", stylers: [{ color: "#121212" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#181818" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#2c2c2c" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#333333" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] },
    { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] },
];

const MapPin = React.memo(({ drop, onPress }: { drop: Drop; onPress: () => void }) => {
    const color = PIN_COLORS[drop.type || 'Work'] || PIN_COLORS['Work'];

    return (
        <Marker
            coordinate={{
                latitude: drop.location_lat ?? drop.location?.lat ?? 0,
                longitude: drop.location_lng ?? drop.location?.lng ?? 0
            }}
            onPress={onPress}
            pinColor={color}
        />
    );
});

export const Map = ({ drops, onDropSelect, userLocation }: MapProps) => {
    const initialRegion = useMemo(() => ({
        latitude: userLocation?.lat ?? 28.6139,
        longitude: userLocation?.lng ?? 77.2090,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
    }), [userLocation]);

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <MapView
                provider={PROVIDER_GOOGLE}
                customMapStyle={mapStyle}
                style={StyleSheet.absoluteFill}
                showsUserLocation={true}
                initialRegion={initialRegion}
                region={userLocation ? {
                    latitude: userLocation.lat,
                    longitude: userLocation.lng,
                    latitudeDelta: 0.1,
                    longitudeDelta: 0.1,
                } : undefined}
            >
                {userLocation && (
                    <Circle
                        center={{ latitude: userLocation.lat, longitude: userLocation.lng }}
                        radius={5000}
                        strokeColor="rgba(193, 255, 114, 0.3)"
                        fillColor="rgba(193, 255, 114, 0.05)"
                        strokeWidth={1}
                    />
                )}

                {(drops ?? []).map((drop) => {
                    const lat = drop.location_lat ?? drop.location?.lat;
                    const lng = drop.location_lng ?? drop.location?.lng;
                    if (lat === undefined || lng === undefined) return null;
                    return <MapPin key={drop.id} drop={drop} onPress={() => onDropSelect(drop)} />;
                })}
            </MapView>
        </View>
    );
};
