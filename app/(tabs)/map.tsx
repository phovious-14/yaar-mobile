import { MapPin, Target, ChevronRight } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { ActivityIndicator, Text, View, TouchableOpacity, FlatList, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Map } from '../../components/features/Map';
import { useDrops } from '../../hooks/use-drops';
import { Drop } from '../../types';

const { width } = Dimensions.get('window');
const CAROUSEL_ITEM_WIDTH = width - 40;

export default function MapScreen() {
    const router = useRouter();
    const flatListRef = React.useRef<FlatList>(null);
    const [userLocation, setUserLocation] = React.useState<{ lat: number; lng: number } | null>(null);
    const [permissionGranted, setPermissionGranted] = React.useState<boolean | null>(null);
    const [selectedDropId, setSelectedDropId] = React.useState<string | null>(null);

    const { data: dropsData, isLoading: dropsLoading } = useDrops({ location: userLocation || undefined });
    
    // ─── Proximity Sorting ─────────────────
    const sortedDrops = React.useMemo(() => {
        const data = dropsData?.pages.flatMap(page => page.data ?? []) ?? [];
        if (!userLocation) return data;

        return [...data].sort((a, b) => {
            const distA = Math.sqrt(Math.pow((a.location_lat ?? 0) - userLocation.lat, 2) + Math.pow((a.location_lng ?? 0) - userLocation.lng, 2));
            const distB = Math.sqrt(Math.pow((b.location_lat ?? 0) - userLocation.lat, 2) + Math.pow((b.location_lng ?? 0) - userLocation.lng, 2));
            return distA - distB;
        });
    }, [dropsData, userLocation]);

    const [locationLoading, setLocationLoading] = React.useState(true);

    useFocusEffect(
        React.useCallback(() => {
            (async () => {
                try {
                    let { status } = await Location.requestForegroundPermissionsAsync();
                    if (status !== 'granted') {
                        setPermissionGranted(false);
                        setLocationLoading(false);
                        return;
                    }
                    setPermissionGranted(true);

                    let location = await Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.Balanced,
                    }).catch(() => Location.getLastKnownPositionAsync({}));

                    if (location) {
                        setUserLocation({ lat: location.coords.latitude, lng: location.coords.longitude });
                    }
                } catch (error) {
                    console.error("Error loading map:", error);
                } finally {
                    setLocationLoading(false);
                }
            })();
        }, [])
    );

    // ─── Selection Sync ─────────────────
    const handleDropSelect = (drop: Drop) => {
        setSelectedDropId(drop.id);
        const index = sortedDrops.findIndex(d => d.id === drop.id);
        if (index !== -1) {
            flatListRef.current?.scrollToIndex({ index, animated: true });
        }
    };

    const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const index = Math.round(event.nativeEvent.contentOffset.x / (CAROUSEL_ITEM_WIDTH + 10));
        if (sortedDrops[index] && sortedDrops[index].id !== selectedDropId) {
            setSelectedDropId(sortedDrops[index].id);
        }
    };

    if (locationLoading || (userLocation && dropsLoading)) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="large" color="#FF5733" />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />

            <View style={{ flex: 1 }}>
                <Map
                    drops={sortedDrops}
                    onDropSelect={handleDropSelect}
                    userLocation={userLocation}
                    selectedDropId={selectedDropId}
                />

                {/* Top Overlay: Context */}
                <SafeAreaView style={{ position: 'absolute', top: 0, left: 16, right: 16 }} pointerEvents="none">
                    <View style={{ 
                        backgroundColor: 'rgba(0,0,0,0.8)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
                        alignSelf: 'flex-start', borderWidth: 1, borderColor: '#1F2937'
                    }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 13 }}>ORACLE_GRID: {sortedDrops.length} ACTIVE</Text>
                    </View>
                </SafeAreaView>

                {/* Recenter Button */}
                <TouchableOpacity 
                    onPress={() => setLocationLoading(true)}
                    style={{ 
                        position: 'absolute', top: 120, right: 16, width: 44, height: 44, borderRadius: 22, 
                        backgroundColor: 'rgba(0,0,0,0.8)', alignItems: 'center', justifyContent: 'center',
                        borderWidth: 1, borderColor: '#1F2937'
                    }}
                >
                    <Target size={20} color="#fff" />
                </TouchableOpacity>

                {/* Mission Carousel */}
                <View style={{ position: 'absolute', bottom: 100 }}>
                    <FlatList
                        ref={flatListRef}
                        data={sortedDrops}
                        horizontal
                        pagingEnabled
                        onScroll={onScroll}
                        scrollEventThrottle={16}
                        showsHorizontalScrollIndicator={false}
                        snapToInterval={CAROUSEL_ITEM_WIDTH + 10}
                        decelerationRate="fast"
                        contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                activeOpacity={0.9}
                                onPress={() => router.push(`/drop/${item.id}` as any)}
                                style={{
                                    width: CAROUSEL_ITEM_WIDTH,
                                    backgroundColor: '#fff',
                                    borderRadius: 24,
                                    padding: 20,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 16,
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10
                                }}
                            >
                                <View style={{ width: 60, height: 60, borderRadius: 16, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                    <MapPin size={24} color="#FF5733" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 10, textTransform: 'uppercase' }}>{item.type}</Text>
                                        <Text style={{ color: '#D1D5DB' }}>•</Text>
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10 }}>NEARBY</Text>
                                    </View>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 16 }} numberOfLines={1}>{item.title}</Text>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, marginTop: 2 }}>₹{item.bounty}</Text>
                                </View>
                                <ChevronRight size={20} color="#D1D5DB" />
                            </TouchableOpacity>
                        )}
                    />
                </View>
            </View>
        </View>
    );
}
