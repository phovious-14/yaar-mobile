import { useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MapPin, Search, User, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DropCard } from '../../components/features/DropCard';
import { Ticker } from '../../components/features/Ticker';
import { useAuth } from '../../components/providers/AuthProvider';
import { Button } from '../../components/ui/Button';
import { RainbowProButton } from '../../components/ui/RainbowProButton';
import { SkeletonDropCard } from '../../components/ui/SkeletonDropCard';
import { useDrops } from '../../hooks/use-drops';
import Theme from '../../constants/Theme';

// ─── Filter chip definitions (Hard Minimalist) ─────────────────
type FilterId = 'all' | 'Work' | 'Instant' | 'Hire';

const FILTER_CHIPS: { id: FilterId; label: string; color: string; activeText: string }[] = [
  { id: 'all', label: 'All', color: '#000', activeText: '#fff' },
  { id: 'Work', label: 'Work', color: '#FF5733', activeText: '#000' },
  { id: 'Instant', label: 'Instant', color: '#000', activeText: '#fff' },
  // { id: 'Hire', label: 'Jobs', color: '#000', activeText: '#fff' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isActiveMode, setIsActiveMode] = useState(false);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const searchRef = useRef<TextInput>(null);
  const [locationName, setLocationName] = useState('Near You');
  const [showSearch, setShowSearch] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationPermission(false);
        return;
      }
      setLocationPermission(true);
      getLocation();
    } catch (error) {
      console.error("Error requesting location permission:", error);
      setLocationPermission(false);
    }
  };

  const getLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({ lat: location.coords.latitude, lng: location.coords.longitude });

      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      if (address && address.length > 0) {
        const { city, isoCountryCode, region } = address[0];
        const displayCity = city || region || 'Location';
        const displayCountry = isoCountryCode || '';
        setLocationName(displayCountry ? `${displayCity}, ${displayCountry}` : displayCity);
      }
    } catch (e) {
      console.log('Error fetching location', e);
    }
  };

  useEffect(() => {
    requestLocationPermission();
  }, []);

  // ─── Data Fetching ─────────────────
  const {
    data,
    isLoading: loading,
    isFetching: refreshing,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useDrops({
    location: userLocation ? { lat: userLocation.lat, lng: userLocation.lng, radiusKm: 5 } : undefined,
    type: activeFilter,
    search: debouncedSearch,
  });

  const drops = useMemo(() => {
    return data?.pages.flatMap(page => page.data ?? []) || [];
  }, [data]);

  const onRefresh = useCallback(() => {
    if (locationPermission === true) {
      getLocation();
      refetch();
    } else {
      requestLocationPermission();
    }
  }, [locationPermission, refetch]);

  // ─── Header ─────────────────
  const header = useMemo(() => (
    <View style={{ marginBottom: 10 }}>
      {/* Top Bar: Simplified (No internal boxes) */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingHorizontal: 16, paddingTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image source={require('../../assets/images/logo-icon.png')} style={{ width: 32, height: 32, borderRadius: 0 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <MapPin size={14} color="#FF5733" />
            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
              {locationName}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity
            onPress={() => setShowSearch(!showSearch)}
            style={{ 
                padding: 8, 
                backgroundColor: showSearch ? '#000' : '#fff', 
                borderRadius: 0, 
                borderWidth: 1, 
                borderColor: '#fff',
            }}
          >
            <Search size={18} color={showSearch ? '#fff' : '#000'} />
          </TouchableOpacity>
          <RainbowProButton
            isPro={false}
            onPress={() => router.push('/pro/subscribe' as any)}
          />

          <TouchableOpacity
            onPress={() => router.push('/(tabs)/hub')}
            style={{ 
                width: 38, height: 38, 
                borderRadius: 0, 
                backgroundColor: '#fff', 
                borderWidth: 1, borderColor: '#fff', 
                alignItems: 'center', justifyContent: 'center', overflow: 'hidden' 
            }}
          >
            {user?.user_metadata?.avatar_url ? (
              <Image source={{ uri: user.user_metadata.avatar_url }} style={{ width: 38, height: 38 }} />
            ) : (
              <User size={20} color="#000" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {showSearch && (
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <View style={{ backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#000', borderRadius: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, height: 48 }}>
            <Search size={18} color="#000" />
            <TextInput
              ref={searchRef}
              placeholder="SEARCH_THE_GRID_UID"
              placeholderTextColor="#888"
              style={{ flex: 1, marginLeft: 12, color: '#000', fontFamily: 'SpaceGrotesk-Bold', fontSize: 14, height: '100%', textTransform: 'uppercase' }}
              value={searchInput}
              onChangeText={setSearchInput}
              returnKeyType="search"
              autoCorrect={false}
              autoFocus={true}
            />
            {searchInput.length > 0 && (
              <TouchableOpacity onPress={() => setSearchInput('')} style={{ padding: 4 }}>
                <X size={18} color="#000" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Filter Chips: Flattened (No Shadow) */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingRight: 32, gap: 10, paddingBottom: 10, }}>
        {FILTER_CHIPS.map((chip) => {
          const isActive = activeFilter === chip.id;
          return (
            <TouchableOpacity
              key={chip.id}
              onPress={() => setActiveFilter(chip.id)}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingHorizontal: 10, paddingVertical: 6, borderRadius: 0,
                borderWidth: 1,
                backgroundColor: isActive ? '#000' : '#fff',
                borderColor: '#000',
                gap: 6,
              }}
            >
              <Text style={{
                fontFamily: 'SpaceGrotesk-Bold', fontSize: 11,
                color: isActive ? '#fff' : '#000',
                textTransform: 'uppercase', letterSpacing: 1.5,
              }}>{chip.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  ), [isActiveMode, activeFilter, searchInput, user, locationName, showSearch]);

  if (locationPermission === false) return (
    <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
      <StatusBar style="dark" />
      <View style={{ backgroundColor: '#000', padding: 20, marginBottom: 24 }}>
          <MapPin size={48} color="#FF5733" />
      </View>
      <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24, marginBottom: 12, textAlign: 'center', textTransform: 'uppercase', fontStyle: 'italic' }}>GPS_LINK_REQUIRED</Text>
      <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', textAlign: 'center', marginBottom: 40, textTransform: 'uppercase', fontSize: 11, letterSpacing: 1 }}>TO_SEE_DROPS_AROUND_YOU_WE_NEED_ACCESS_TO_YOUR_COORDINATES.</Text>
      <TouchableOpacity 
        onPress={requestLocationPermission}
        style={{
            backgroundColor: '#000', paddingVertical: 18, paddingHorizontal: 32,
            borderWidth: 1, borderColor: '#000'
        }}
      >
          <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 14, textTransform: 'uppercase' }}>ENABLE_LOCATION_UID</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Ticker />
        {header}
        {loading && !refreshing ? (
          <View style={{ padding: 16 }}>
            <SkeletonDropCard />
            <SkeletonDropCard />
            <SkeletonDropCard />
          </View>
        ) : (
          <FlatList
            data={drops}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
                <DropCard drop={item} userLocation={userLocation} onPress={() => router.push(`/drop/${item.id}` as any)} />
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 120 }}
            onEndReached={() => {
              if (hasNextPage) fetchNextPage();
            }}
            onEndReachedThreshold={0.5}
            ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color="#000" style={{ marginVertical: 20 }} /> : null}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" colors={["#000"]} />
            }
            ListEmptyComponent={
              <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 80 }}>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 }}>
                  {searchInput ? `NO_RESULTS_FOR_"${searchInput.toUpperCase()}"` : 'NO_DROPS_FOUND_ON_GRID'}
                </Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </View>
  );
}
