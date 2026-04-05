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
    {
        "elementType": "geometry",
        "stylers": [{ "color": "#f5f5f5" }]
    },
    {
        "elementType": "labels.icon",
        "stylers": [{ "visibility": "off" }]
    },
    {
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#616161" }]
    },
    {
        "elementType": "labels.text.stroke",
        "stylers": [{ "color": "#f5f5f5" }]
    },
    {
        "featureType": "administrative.land_parcel",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#bdbdbd" }]
    },
    {
        "featureType": "poi",
        "elementType": "geometry",
        "stylers": [{ "color": "#eeeeee" }]
    },
    {
        "featureType": "poi",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#757575" }]
    },
    {
        "featureType": "poi.park",
        "elementType": "geometry",
        "stylers": [{ "color": "#e5e5e5" }]
    },
    {
        "featureType": "road",
        "elementType": "geometry",
        "stylers": [{ "color": "#ffffff" }]
    },
    {
        "featureType": "road.arterial",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#757575" }]
    },
    {
        "featureType": "road.highway",
        "elementType": "geometry",
        "stylers": [{ "color": "#dadada" }]
    },
    {
        "featureType": "road.highway",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#616161" }]
    },
    {
        "featureType": "road.local",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#9e9e9e" }]
    },
    {
        "featureType": "transit.line",
        "elementType": "geometry",
        "stylers": [{ "color": "#e5e5e5" }]
    },
    {
        "featureType": "transit.station",
        "elementType": "geometry",
        "stylers": [{ "color": "#eeeeee" }]
    },
    {
        "featureType": "water",
        "elementType": "geometry",
        "stylers": [{ "color": "#f2f2f2" }]
    },
    {
        "featureType": "water",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#9e9e9e" }]
    }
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
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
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
                    <>
                        {/* Simulated Radial Gradient (Outer Glow) */}
                        <Circle
                            center={{ latitude: userLocation.lat, longitude: userLocation.lng }}
                            radius={5000}
                            strokeColor="rgba(122, 169, 52, 0.4)"
                            fillColor="rgba(193, 255, 114, 0.05)"
                            strokeWidth={0.5}
                        />
                        {/* Secondary Ring for Soft Fade */}
                        <Circle
                            center={{ latitude: userLocation.lat, longitude: userLocation.lng }}
                            radius={4950}
                            strokeColor="rgba(193, 255, 114, 0.15)"
                            fillColor="transparent"
                            strokeWidth={1}
                        />
                        {/* Main Boundary Border (Darker) */}
                        <Circle
                            center={{ latitude: userLocation.lat, longitude: userLocation.lng }}
                            radius={5000}
                            strokeColor="rgba(122, 169, 52, 0.9)"
                            fillColor="transparent"
                            strokeWidth={0.5}
                        />
                    </>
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
