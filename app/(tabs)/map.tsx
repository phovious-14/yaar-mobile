import { BlurView } from 'expo-blur';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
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
            <View className="flex-1 bg-black items-center justify-center">
                <ActivityIndicator size="large" color="#FF5733" />
            </View>
        );
    }

    if (permissionGranted === false) {
        return (
            <View className="flex-1 bg-black items-center justify-center px-6">
                <Text className="text-white text-lg text-center mb-4">Location permission is required to view the map.</Text>
                <Button variant="primary" size="lg" onPress={() => setLocationLoading(true)}>
                    Retry Permission
                </Button>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-black" edges={['top']}>
            <StatusBar style="light" />

            <View className="flex-1 relative">
                <Map
                    drops={drops}
                    onDropSelect={setSelectedDrop}
                    userLocation={userLocation}
                />

                {/* Overlay UI */}
                <View className="absolute top-4 left-6 pointer-events-none">
                    <BlurView intensity={20} tint="dark" className="rounded-full overflow-hidden">
                        <View className="px-4 py-2 bg-white/10">
                            <Text style={{ fontFamily: 'Syne-Bold' }} className="text-white font-bold text-xs uppercase tracking-widest">Yaar Map</Text>
                        </View>
                    </BlurView>
                </View>

                {/* Bottom Drop Details */}
                <View className="absolute bottom-24 left-4 right-4">
                    {selectedDrop && (
                        <Animated.View
                            key={selectedDrop.id}
                            entering={FadeInDown.springify().damping(12).stiffness(100)}
                            exiting={FadeOutDown.duration(200)}
                            layout={LinearTransition.springify()}
                            style={{
                                borderRadius: 20,
                                overflow: 'hidden',
                                elevation: 12,
                                shadowColor: '#000',
                                shadowOffset: { width: 0, height: 10 },
                                shadowOpacity: 0.3,
                                shadowRadius: 20,
                            }}
                        >
                            <BlurView intensity={90} tint="systemThickMaterialDark" style={{ padding: 16 }}>
                                {/* Type accent bar */}
                                <View style={{
                                    position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                                    backgroundColor: selectedDrop.type === 'Work' ? '#C1FF72' : selectedDrop.type === 'Instant' ? '#FBBF24' : selectedDrop.type === 'Hire' ? '#A78BFA' : '#FB7185',
                                }} />

                                {/* Close */}
                                <View className="absolute top-3 right-3 z-10">
                                    <View
                                        style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                        <Text onPress={() => setSelectedDrop(null)} style={{ color: '#fff', fontSize: 14, fontWeight: '600', lineHeight: 16 }}>✕</Text>
                                    </View>
                                </View>

                                {/* Header: Type + Host */}
                                <View className="flex-row items-center mb-3">
                                    <View style={{
                                        backgroundColor: selectedDrop.type === 'Work' ? 'rgba(193,255,114,0.15)' : selectedDrop.type === 'Instant' ? 'rgba(251,191,36,0.15)' : selectedDrop.type === 'Hire' ? 'rgba(167,139,250,0.15)' : 'rgba(251,113,133,0.15)',
                                        paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                                    }}>
                                        <Text style={{
                                            fontFamily: 'SpaceGrotesk-Bold',
                                            color: selectedDrop.type === 'Work' ? '#C1FF72' : selectedDrop.type === 'Instant' ? '#FBBF24' : selectedDrop.type === 'Hire' ? '#A78BFA' : '#FB7185',
                                            fontSize: 10, textTransform: 'uppercase', letterSpacing: 1,
                                        }}>{selectedDrop.type}</Text>
                                    </View>
                                    {selectedDrop.host?.name && (
                                        <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.4)', fontSize: 11, marginLeft: 8 }}>
                                            by {selectedDrop.host.name}
                                        </Text>
                                    )}
                                </View>

                                {/* Title */}
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18, marginBottom: 4, paddingRight: 30 }}>
                                    {selectedDrop.title}
                                </Text>

                                {/* Description */}
                                <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.45)', fontSize: 13, lineHeight: 18, marginBottom: 14 }} numberOfLines={2}>
                                    {selectedDrop.description || "No description provided."}
                                </Text>

                                {/* Footer: Bounty + CTA */}
                                <View className="flex-row items-center justify-between">
                                    <View>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: 'rgba(255,255,255,0.35)', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 2 }}>
                                            Bounty
                                        </Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#C1FF72', fontSize: 22 }}>
                                            ₹{selectedDrop.bounty}
                                        </Text>
                                    </View>

                                    <View style={{
                                        backgroundColor: '#fff',
                                        paddingHorizontal: 20, paddingVertical: 10,
                                        borderRadius: 14,
                                    }}>
                                        <Text
                                            onPress={() => router.push(`/drop/${selectedDrop.id}` as any)}
                                            style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 13, letterSpacing: 0.3 }}
                                        >
                                            View Drop →
                                        </Text>
                                    </View>
                                </View>
                            </BlurView>
                        </Animated.View>
                    )}
                </View>
            </View>
        </SafeAreaView>
    );
}
