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
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24, textAlign: 'center', marginBottom: 12 }}>GPS Access Required</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, textAlign: 'center', marginBottom: 32, lineHeight: 22 }}>
                    We need your location to show missions happening in your immediate vicinity.
                </Text>
                <TouchableOpacity 
                    onPress={() => setLocationLoading(true)}
                    style={{ backgroundColor: '#111', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 28 }}
                >
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 15 }}>Retry Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }} edges={['top']}>
            <StatusBar style="dark" />

            <View style={{ flex: 1, position: 'relative' }}>
                <Map
                    drops={drops}
                    onDropSelect={setSelectedDrop}
                    userLocation={userLocation}
                />

                {/* Overlay UI: Minimalist Pills */}
                <View style={{ position: 'absolute', top: 20, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ 
                        backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 20, paddingVertical: 10, 
                        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 
                    }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 14 }}>Yaar Map</Text>
                    </View>

                    <TouchableOpacity 
                        onPress={async () => {
                            try {
                                setLocationLoading(true);
                                let location = await Location.getCurrentPositionAsync({
                                    accuracy: Location.Accuracy.Balanced,
                                }).catch(() => Location.getLastKnownPositionAsync({}));
                                
                                if (location) {
                                    const userLoc = { lat: location.coords.latitude, lng: location.coords.longitude };
                                    setUserLocation(userLoc);
                                    // React Query will automatically refetch because queryKey depends on userLocation
                                }
                            } catch (e) {
                                console.error(e);
                            } finally {
                                setLocationLoading(false);
                            }
                        }}
                        style={{ 
                            backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, 
                            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
                            flexDirection: 'row', alignItems: 'center', gap: 8
                        }}
                    >
                        {locationLoading ? (
                            <ActivityIndicator size="small" color="#FF5733" />
                        ) : (
                            <>
                                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e' }} />
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 12, textTransform: 'uppercase' }}>Refresh Area</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Bottom Drop Details: Floating Sheet */}
                <View style={{ position: 'absolute', bottom: 110, left: 20, right: 20 }}>
                    {selectedDrop && (
                        <Animated.View
                            key={selectedDrop.id}
                            entering={FadeInDown.springify().damping(15).stiffness(120)}
                            exiting={FadeOutDown.duration(200)}
                            layout={LinearTransition.springify()}
                            style={{
                                borderRadius: 28,
                                backgroundColor: '#fff',
                                padding: 24,
                                shadowColor: '#000',
                                shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10
                            }}
                        >
                                {/* Close Button */}
                                <TouchableOpacity 
                                    onPress={() => setSelectedDrop(null)}
                                    style={{ 
                                        position: 'absolute', top: 16, right: 16, zIndex: 10, width: 32, height: 32, 
                                        backgroundColor: '#F3F4F6', borderRadius: 16, alignItems: 'center', justifyContent: 'center' 
                                    }}
                                >
                                    <Text style={{ color: '#111', fontSize: 12, fontFamily: 'SpaceGrotesk-Bold' }}>✕</Text>
                                </TouchableOpacity>
 
                                {/* Header: Type + Host */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
                                    <View style={{
                                        backgroundColor: selectedDrop.type === 'Instant' ? '#FFF3F0' : '#F3F4F6',
                                        paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12
                                    }}>
                                        <Text style={{
                                            fontFamily: 'SpaceGrotesk-Bold',
                                            color: selectedDrop.type === 'Instant' ? '#FF5733' : '#4B5563',
                                            fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5,
                                        }}>{selectedDrop.type === 'Instant' ? 'URGENT' : (selectedDrop.type === 'Work' ? 'MISSION' : selectedDrop.type)}</Text>
                                    </View>
                                    {selectedDrop.host?.name && (
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11, marginLeft: 10 }}>
                                             by {selectedDrop.host.name}
                                        </Text>
                                    )}
                                </View>
 
                                {/* Title */}
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 22, marginBottom: 10, paddingRight: 40 }}>
                                    {selectedDrop.title}
                                </Text>
 
                                {/* Description */}
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14, lineHeight: 22, marginBottom: 20 }} numberOfLines={2}>
                                    {selectedDrop.description || "No description provided"}
                                </Text>
 
                                {/* Footer: Bounty + CTA */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <View>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}>
                                            BOUNTY
                                        </Text>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 28 }}>
                                            ₹{selectedDrop.bounty}
                                        </Text>
                                    </View>
 
                                    <TouchableOpacity
                                        onPress={() => router.push(`/drop/${selectedDrop.id}` as any)}
                                        style={{
                                            backgroundColor: '#111',
                                            paddingHorizontal: 28, paddingVertical: 14,
                                            borderRadius: 24,
                                            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4
                                        }}
                                    >
                                        <Text
                                            style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 14 }}
                                        >
                                            View Mission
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
