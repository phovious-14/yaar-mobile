import { useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AlertTriangle, MapPin, Search, User, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, AppState, FlatList, Image, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DropCard } from '../../components/features/DropCard';
import { Ticker } from '../../components/features/Ticker';
import { useAuth } from '../../components/providers/AuthProvider';
import { Button } from '../../components/ui/Button';
import { ConfirmationModal, ModalType } from '../../components/ui/ConfirmationModal';
import { RainbowProButton } from '../../components/ui/RainbowProButton';
import { SkeletonDropCard } from '../../components/ui/SkeletonDropCard';
import { useDrops } from '../../hooks/use-drops';
import { useProfile } from '../../hooks/use-profile';
import { usePurchases } from '../../components/providers/PurchasesProvider';
import Theme from '../../constants/Theme';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { isPro } = usePurchases();
  const { data: profile } = useProfile(user?.id);
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isActiveMode, setIsActiveMode] = useState(false);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const searchRef = useRef<TextInput>(null);
  const [locationName, setLocationName] = useState('Near You');
  const [showSearch, setShowSearch] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // ─── Profile Completeness Check ─────────────────
  const profileIssues = useMemo(() => {
    if (!profile) return [];
    const issues: string[] = [];
    if (!profile.name?.trim()) issues.push('Your name is not set');
    if (!profile.mobile?.trim()) issues.push('Mobile number is missing');
    const isBusiness = profile.account_type === 'business';
    if (isBusiness) {
      if (!profile.catalog || profile.catalog.length === 0) issues.push('Service catalog is empty — you won\'t receive lead notifications');
      if (!profile.business_name?.trim()) issues.push('Business name is not set');
    } else {
      if (!profile.available_for || profile.available_for.length === 0) issues.push('Expertise stack is empty — you won\'t receive mission notifications');
    }
    return issues;
  }, [profile]);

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
  }, !!userLocation);

  const drops = useMemo(() => {
    const rawDrops = data?.pages.flatMap(page => page.data ?? []) || [];
    
    // Front-end instant filter for responsiveness + Tag/Skill searching
    if (!searchInput.trim()) return rawDrops;
    
    const searchLow = searchInput.toLowerCase();
    return rawDrops.filter(drop => {
        const inTitle = drop.title.toLowerCase().includes(searchLow);
        const inDesc = drop.description?.toLowerCase().includes(searchLow);
        const inLoc = drop.location_name?.toLowerCase().includes(searchLow);
        const inCat = drop.dynamic_category?.toLowerCase().includes(searchLow);
        
        const tags = Array.isArray(drop.tags) ? drop.tags : [];
        const skills = Array.isArray(drop.skills_required) ? drop.skills_required : [];
        const combinedLabels = [...tags, ...skills].map(t => t.toLowerCase());
        const inLabels = combinedLabels.some(t => t.includes(searchLow));
        
        return inTitle || inDesc || inLoc || inCat || inLabels;
    });
  }, [data, searchInput]);

  // ─── Filter Category persistence ─────────────────
  const [knownCategories, setKnownCategories] = useState<string[]>([]);

  useEffect(() => {
    if (drops.length > 0) {
      setKnownCategories(prev => {
        const currentSet = new Set(prev);
        let changed = false;
        drops.forEach(drop => {
          if (drop.dynamic_category && !currentSet.has(drop.dynamic_category)) {
            currentSet.add(drop.dynamic_category);
            changed = true;
          }
        });
        return changed ? Array.from(currentSet).sort() : prev;
      });
    }
  }, [drops]);

  const FILTER_CHIPS = useMemo(() => {
    const filters = [{ id: 'all', label: 'All' }];
    knownCategories.forEach(cat => {
      filters.push({ id: cat, label: cat });
    });
    return filters;
  }, [knownCategories]);

  const onRefresh = useCallback(() => {
    if (locationPermission === true) {
      getLocation();
      refetch();
    } else {
      requestLocationPermission();
    }
  }, [locationPermission, refetch]);

  // ─── Auto-Reload on App Focus ─────────────────
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        console.log('App focused - auto-reloading grid...');
        onRefresh();
      }
    });

    return () => subscription.remove();
  }, [onRefresh]);

  // ─── Search Animation ─────────────────
  const searchPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (refreshing && searchInput.trim().length > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(searchPulse, { toValue: 1.3, duration: 600, useNativeDriver: true }),
          Animated.timing(searchPulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      searchPulse.stopAnimation();
      Animated.spring(searchPulse, { toValue: 1, useNativeDriver: true }).start();
    }
  }, [refreshing, searchInput]);

  // ─── Header ─────────────────
  const header = useMemo(() => (
    <View style={{ marginBottom: 4 }}>
      {/* Top Bar: Modernized */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, paddingHorizontal: 16, paddingTop: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image source={require('../../assets/images/logo-icon.png')} style={{ width: 40, height: 40, borderRadius: 12 }} />
          <View>
            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 16 }}>Yaar</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <MapPin size={10} color="#FF5733" />
              <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11 }}>
                {locationName}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity
            onPress={() => setShowSearch(!showSearch)}
            style={{ 
                padding: 10, 
                backgroundColor: showSearch ? '#111' : '#F3F4F6', 
                borderRadius: 20, 
            }}
          >
            <Search size={18} color={showSearch ? '#fff' : '#4B5563'} />
          </TouchableOpacity>
          {/* <RainbowProButton
            isPro={isPro}
            onPress={() => router.push('/pro/subscribe' as any)}
          /> */}

          <TouchableOpacity
            onPress={() => router.push('/(tabs)/hub')}
            style={{ 
                width: 40, height: 40, 
                borderRadius: 20, 
                backgroundColor: '#F3F4F6', 
                alignItems: 'center', justifyContent: 'center', overflow: 'hidden' 
            }}
          >
            {user?.user_metadata?.avatar_url ? (
              <Image source={{ uri: user.user_metadata.avatar_url }} style={{ width: 40, height: 40 }} />
            ) : (
              <User size={20} color="#4B5563" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {showSearch && (
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <View style={{ backgroundColor: '#F3F4F6', borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 52 }}>
            <Animated.View style={{ transform: [{ scale: searchPulse }], opacity: searchPulse.interpolate({ inputRange: [1, 1.3], outputRange: [1, 0.6] }) }}>
              <Search size={18} color={refreshing ? "#FF5733" : "#9CA3AF"} />
            </Animated.View>
            <TextInput
              ref={searchRef}
              placeholder="Search by title, tags, or skills..."
              placeholderTextColor="#9CA3AF"
              style={{ flex: 1, marginLeft: 10, color: '#111', fontFamily: 'SpaceGrotesk-Bold', fontSize: 13, height: '100%' }}
              value={searchInput}
              onChangeText={setSearchInput}
              returnKeyType="search"
              autoCorrect={false}
              autoFocus={true}
            />
            {refreshing && searchInput.length > 0 ? (
                <ActivityIndicator size="small" color="#FF5733" style={{ marginRight: 8 }} />
            ) : searchInput.length > 0 && (
              <TouchableOpacity onPress={() => setSearchInput('')} style={{ padding: 4 }}>
                <X size={18} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Filter Chips: Pill Design */}
      {drops.length > 0 && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={{ paddingHorizontal: 24, paddingRight: 32, gap: 10, paddingBottom: 8, marginTop: 10 }}
        >
          {FILTER_CHIPS.map((chip) => {
            const isActive = activeFilter === chip.id;
            const isAll = chip.id === 'all';
            return (
              <TouchableOpacity
                key={chip.id}
                onPress={() => setActiveFilter(chip.id)}
                style={{
                  flexDirection: 'row', alignItems: 'center',
                  paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
                  backgroundColor: isActive ? '#111' : '#F3F4F6',
                  borderWidth: 1, borderColor: isActive ? '#111' : (isAll ? '#E5E7EB' : 'transparent'),
                  gap: 6,
                }}
              >
                <Text style={{
                  fontFamily: 'SpaceGrotesk-Bold', fontSize: 13,
                  color: isActive ? '#fff' : (isAll ? '#111' : '#6B7280'),
                  textTransform: 'capitalize'
                }}>{chip.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  ), [isActiveMode, activeFilter, searchInput, user, locationName, showSearch, FILTER_CHIPS, drops]);

  if (locationPermission === false) return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
      <StatusBar style="dark" />
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 32, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5 }}>
          <MapPin size={32} color="#FF5733" />
      </View>
      <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 28, marginBottom: 12, textAlign: 'center' }}>Location Access</Text>
      <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', textAlign: 'center', marginBottom: 40, lineHeight: 22 }}>To see drops around you, we need access to your coordinates.</Text>
      <TouchableOpacity 
        onPress={requestLocationPermission}
        activeOpacity={0.8}
        style={{
            backgroundColor: '#111', paddingVertical: 18, paddingHorizontal: 32,
            borderRadius: 32, width: '100%', alignItems: 'center',
            shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8
        }}
      >
          <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 16 }}>Allow Access</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Ticker />
        {profileIssues.length > 0 && (
          <TouchableOpacity
            onPress={() => setShowProfileModal(true)}
            activeOpacity={0.8}
            style={{
              flexDirection: 'row', alignItems: 'center', gap: 10,
              marginHorizontal: 16, marginBottom: 8, marginTop: 4,
              backgroundColor: '#FFFBEB', borderRadius: 14,
              paddingHorizontal: 14, paddingVertical: 12,
              borderWidth: 1, borderColor: '#FDE68A',
            }}
          >
            <AlertTriangle size={18} color="#D97706" />
            <Text style={{ flex: 1, fontFamily: 'SpaceGrotesk-Bold', color: '#92400E', fontSize: 12, lineHeight: 17 }}>
              Your profile is incomplete — tap to see what's missing
            </Text>
          </TouchableOpacity>
        )}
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
              <View style={{ paddingHorizontal: 16, paddingBottom: 4 }}>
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
              <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 80, paddingHorizontal: 40 }}>
                <Search size={48} color="#D1D5DB" style={{ marginBottom: 16 }} />
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 15, textAlign: 'center', lineHeight: 22 }}>
                  {searchInput ? `No drops found for "${searchInput}" in this sector.` : 'No drops found on the grid right now.'}
                </Text>
              </View>
            }
          />
        )}
        <ConfirmationModal
          isVisible={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          onConfirm={() => {
            setShowProfileModal(false);
            router.push(profile?.account_type === 'business' ? '/profile/edit-business' as any : '/profile/edit' as any);
          }}
          title="Incomplete Profile"
          message={`Your profile is missing key details that affect how you appear and get notified:\n\n${profileIssues.map(i => `• ${i}`).join('\n')}\n\nWithout these, you may miss relevant drops and notifications near you.`}
          confirmLabel="Complete Profile"
          type="info"
        />
      </SafeAreaView>
    </View>
  );
}
