import { BlurView } from 'expo-blur';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { ActivityIndicator, Text, View, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Map } from '../../components/features/Map';
import { Button } from '../../components/ui/Button';
import { useDrops } from '../../hooks/use-drops';
import { Drop } from '../../types';

export default function MapScreen() {
    const router = useRouter();
    const [selectedDrop, setSelectedDrop] = React.useState<Drop | null>(null);
    const [userLocation, setUserLocation] = React.useState<{ lat: number; lng: number } | null>(null);
    const [permissionGranted, setPermissionGranted] = React.useState<boolean | null>(null);

    const { data: dropsData, isLoading: dropsLoading, refetch: refetchDrops } = useDrops({ location: userLocation || undefined });
    const drops = React.useMemo(() => dropsData?.pages.flatMap(page => page.data ?? []) ?? [], [dropsData]);
    const [locationLoading, setLocationLoading] = React.useState(true);

    useFocusEffect(
        React.useCallback(() => {
            (async () => {
                try {
                    // Request Permission
                    let { status } = await Location.requestForegroundPermissionsAsync();
                    if (status !== 'granted') {
                        setPermissionGranted(false);
                        setLocationLoading(false);
                        return;
                    }
                    setPermissionGranted(true);

                    // Get Location
                    let location = await Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.Balanced,
                    }).catch(() => Location.getLastKnownPositionAsync({}));

                    if (location) {
                        const userLoc = {
                            lat: location.coords.latitude,
                            lng: location.coords.longitude
                        };
                        setUserLocation(userLoc);
                    } else {
                        // Fallback to a default location (e.g., New Delhi) if GPS fails
                        setUserLocation({ lat: 28.6139, lng: 77.2090 });
                    }
                } catch (error) {
                    console.error("Error loading map location:", error);
                    // Fallback to a default location on error
                    setUserLocation({ lat: 28.6139, lng: 77.2090 });
                } finally {
                    setLocationLoading(false);
                }
            })();
        }, [])
    );

    if (locationLoading || (userLocation && dropsLoading)) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="large" color="#FF5733" />
            </View>
        );
    }

    if (permissionGranted === false) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 18, textAlign: 'center', marginBottom: 20, textTransform: 'uppercase' }}>GPS_ACCESS_REQUIRED</Text>
                <Button variant="primary" size="lg" onPress={() => setLocationLoading(true)}>
                    RETRY_PERMISSION
                </Button>
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
            <StatusBar style="dark" />

            <View style={{ flex: 1, position: 'relative' }}>
                <Map
                    drops={drops}
                    onDropSelect={setSelectedDrop}
                    userLocation={userLocation}
                />

                {/* Overlay UI */}
                <View style={{ position: 'absolute', top: 16, left: 16 }}>
                    <View style={{ backgroundColor: '#fff', borderWidth: 2, borderColor: '#000', paddingHorizontal: 16, paddingVertical: 8, shadowColor: '#000', shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 }}>YAAR_MAP</Text>
                    </View>
                </View>

                {/* Bottom Drop Details */}
                <View style={{ position: 'absolute', bottom: 100, left: 16, right: 16 }}>
                    {selectedDrop && (
                        <Animated.View
                            key={selectedDrop.id}
                            entering={FadeInDown.springify().damping(12).stiffness(100)}
                            exiting={FadeOutDown.duration(200)}
                            layout={LinearTransition.springify()}
                            style={{
                                borderRadius: 0,
                                backgroundColor: '#fff',
                                borderWidth: 3,
                                borderColor: '#000',
                                padding: 20,
                                shadowColor: '#000',
                                shadowOffset: { width: 6, height: 6 }, shadowOpacity: 1, shadowRadius: 0
                            }}
                        >
                                {/* Type accent bar */}
                                <View style={{
                                    position: 'absolute', top: 0, left: 0, right: 0, height: 4,
                                    backgroundColor: selectedDrop.type === 'Work' ? '#000' : selectedDrop.type === 'Instant' ? '#FF5733' : '#000',
                                }} />

                                {/* Close */}
                                <TouchableOpacity 
                                    onPress={() => setSelectedDrop(null)}
                                    style={{ position: 'absolute', top: 12, right: 12, zIndex: 10, width: 28, height: 28, backgroundColor: '#fff', borderWidth: 2, borderColor: '#000', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    <Text style={{ color: '#000', fontSize: 14, fontFamily: 'SpaceGrotesk-Bold' }}>✕</Text>
                                </TouchableOpacity>

                                {/* Header: Type + Host */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                    <View style={{
                                        backgroundColor: selectedDrop.type === 'Instant' ? '#FF5733' : '#000',
                                        paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#000'
                                    }}>
                                        <Text style={{
                                            fontFamily: 'SpaceGrotesk-Bold',
                                            color: '#fff',
                                            fontSize: 9, textTransform: 'uppercase', letterSpacing: 1,
                                        }}>{selectedDrop.type === 'Instant' ? 'URGENT' : selectedDrop.type}</Text>
                                    </View>
                                    {selectedDrop.host?.name && (
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, marginLeft: 8, textTransform: 'uppercase' }}>
                                             {selectedDrop.host.name}
                                        </Text>
                                    )}
                                </View>

                                {/* Title */}
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, marginBottom: 8, paddingRight: 30, textTransform: 'uppercase', fontStyle: 'italic' }}>
                                    {selectedDrop.title}
                                </Text>

                                {/* Description */}
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#444', fontSize: 13, lineHeight: 18, marginBottom: 18, textTransform: 'uppercase' }} numberOfLines={2}>
                                    {selectedDrop.description || "NO_DESCRIPTION_PROVIDED"}
                                </Text>

                                {/* Footer: Bounty + CTA */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <View>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 2 }}>
                                            BOUNTY
                                        </Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 24 }}>
                                            ₹{selectedDrop.bounty}
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={() => router.push(`/drop/${selectedDrop.id}` as any)}
                                        style={{
                                            backgroundColor: '#FF5733',
                                            paddingHorizontal: 24, paddingVertical: 12,
                                            borderWidth: 3, borderColor: '#000',
                                            shadowColor: '#000', shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0
                                        }}
                                    >
                                        <Text
                                            style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase' }}
                                        >
                                            OPEN_NODE →
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                        </Animated.View>
                    )}
                </View>
            </View>
        </SafeAreaView>
    );
}
