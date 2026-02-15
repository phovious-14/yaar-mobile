import { useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MapPin, Search, User, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DropCard } from '../../components/features/DropCard';
import { useAuth } from '../../components/providers/AuthProvider';
import { Button } from '../../components/ui/Button';
import { useDrops } from '../../hooks/use-drops';
import { Drop } from '../../types';

// ─── Filter chip definitions (type-only) ─────────────────
type FilterId = 'all' | 'Work' | 'Instant' | 'Hire' | 'Dating';

const FILTER_CHIPS: { id: FilterId; label: string; color: string; activeText: string }[] = [
  { id: 'all', label: 'All', color: '#fff', activeText: '#000' },
  { id: 'Work', label: 'Work', color: '#C1FF72', activeText: '#000' },
  { id: 'Instant', label: 'Instant', color: '#FBBF24', activeText: '#000' },
  { id: 'Hire', label: 'Jobs', color: '#A78BFA', activeText: '#fff' },
  { id: 'Dating', label: 'Dating', color: '#FB7185', activeText: '#fff' },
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

  const { data: drops = [], isLoading: loading, isFetching: refreshing, refetch } = useDrops({
    location: userLocation ? { lat: userLocation.lat, lng: userLocation.lng, radiusKm: 10 } : undefined,
    type: 'all', // Fetch all to ensure counts are correct
    search: debouncedSearch,
  });

  // No need for separate useEffect for fetching, handled by useQuery

  const onRefresh = useCallback(() => {
    if (locationPermission === true) {
      getLocation();
      refetch();
    } else {
      requestLocationPermission();
    }
  }, [locationPermission, refetch]);

  // ─── Filter by type + text search ─────────────────
  // Client-side filtering to keep counts accurate
  const filteredDrops = useMemo(() => {
    if (activeFilter === 'all') return drops;
    return drops.filter((d: Drop) => d.type === activeFilter);
  }, [drops, activeFilter]);

  // Count drops per type for badges
  const filterCounts = useMemo(() => {
    const counts: Record<FilterId, number> = { all: drops.length, Work: 0, Instant: 0, Hire: 0, Dating: 0 };
    drops.forEach((d: Drop) => {
      if (d.type in counts) counts[d.type as FilterId]++;
    });
    return counts;
  }, [drops]);

  // ─── Stable header ─────────────────
  const header = useMemo(() => (
    <View style={{ marginBottom: 16 }}>
      {/* Top Bar */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingHorizontal: 16, paddingTop: 8 }}>
        {/* Left: Logo & Location */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Image source={require('../../assets/images/logo-icon.png')} style={{ width: 32, height: 32, borderRadius: 8 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <MapPin size={12} color="#FF5733" />
            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#666', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5 }}>
              {locationName}
            </Text>
          </View>
        </View>

        {/* Right: Search & Profile */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity
            onPress={() => router.push('/pro/subscribe' as any)}
            style={{
              paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: 10,
              borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)', alignItems: 'center', justifyContent: 'center'
            }}
          >
            <Text style={{ fontFamily: 'Syne-Bold', color: '#f59e0b', fontSize: 10 }}>PRO</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowSearch(!showSearch)}
            style={{ padding: 6, backgroundColor: showSearch ? '#FF5733' : 'rgba(255,255,255,0.05)', borderRadius: 12, borderWidth: 1, borderColor: showSearch ? '#FF5733' : 'rgba(255,255,255,0.1)' }}
          >
            <Search size={18} color={showSearch ? '#000' : '#fff'} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(tabs)/hub')}
            style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
          >
            {user?.user_metadata?.avatar_url ? (
              <Image source={{ uri: user.user_metadata.avatar_url }} style={{ width: 32, height: 32 }} />
            ) : (
              <User size={16} color="gray" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar (Popup) */}
      {showSearch && (
        <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
          <View style={{ backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: 'rgba(255,87,51,0.5)', borderRadius: 20, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, height: 42 }}>
            <Search size={15} color="#FF5733" />
            <TextInput
              ref={searchRef}
              placeholder="Search by title, tags, location…"
              placeholderTextColor="#555"
              style={{ flex: 1, marginLeft: 8, color: '#fff', fontFamily: 'Outfit-Regular', fontSize: 13, height: '100%' }}
              value={searchInput}
              onChangeText={setSearchInput}
              returnKeyType="search"
              autoCorrect={false}
              autoFocus={true}
            />
            {searchInput.length > 0 && (
              <TouchableOpacity onPress={() => setSearchInput('')} style={{ padding: 4 }}>
                <X size={14} color="#666" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Filter Chips — by type only */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingRight: 32, gap: 6 }}>
        {FILTER_CHIPS.map((chip) => {
          const isActive = activeFilter === chip.id;
          const count = filterCounts[chip.id];
          return (
            <TouchableOpacity
              key={chip.id}
              onPress={() => setActiveFilter(chip.id)}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16,
                borderWidth: 1,
                backgroundColor: isActive ? chip.color : 'rgba(255,255,255,0.04)',
                borderColor: isActive ? chip.color : 'rgba(255,255,255,0.08)',
                gap: 5,
              }}
            >
              <Text style={{
                fontFamily: 'SpaceGrotesk-Bold', fontSize: 10,
                color: isActive ? chip.activeText : '#888',
                textTransform: 'uppercase', letterSpacing: 0.8,
              }}>{chip.label}</Text>
              {count > 0 && (
                <View style={{
                  minWidth: 16, height: 16, borderRadius: 8,
                  backgroundColor: isActive ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.08)',
                  alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
                }}>
                  <Text style={{
                    fontFamily: 'SpaceGrotesk-Bold', fontSize: 9,
                    color: isActive ? chip.activeText : '#666',
                  }}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  ), [isActiveMode, activeFilter, filterCounts, searchInput, user, locationName, showSearch]);

  if (locationPermission === false) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
        <StatusBar style="light" />
        <MapPin size={48} color="#FF5733" />
        <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20, marginTop: 16, marginBottom: 8, textAlign: 'center' }}>Location Needed</Text>
        <Text style={{ fontFamily: 'Outfit-Regular', color: '#888', textAlign: 'center', marginBottom: 32 }}>
          To see drops around you, we need access to your location.
        </Text>
        <Button variant="primary" size="lg" onPress={requestLocationPermission}>
          Enable Location
        </Button>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {header}
        <FlatList
          data={filteredDrops}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 16 }}>
              <DropCard drop={item} userLocation={userLocation} onPress={() => router.push(`/drop/${item.id}` as any)} />
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#FF5733"
              colors={["#FF5733"]}
            />
          }
          ListEmptyComponent={
            !loading ? (
              <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 80 }}>
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#555', fontSize: 14 }}>
                  {searchInput ? `No results for "${searchInput}"` : 'No drops found'}
                </Text>
              </View>
            ) : (
              <View style={{ paddingVertical: 80 }}>
                <ActivityIndicator size="large" color="#FF5733" />
              </View>
            )
          }
        />
      </SafeAreaView>
    </View>
  );
}
