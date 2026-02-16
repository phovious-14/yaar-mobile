import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { supabase } from '../lib/supabase';

const LOCATION_UPDATE_INTERVAL = 5 * 60 * 1000; // 5 minutes
const LAST_LOCATION_UPDATE_KEY = 'last_location_update';

export function useLocationTracking() {
    const [location, setLocation] = useState<Location.LocationObject | null>(null);

    const updateLocation = async () => {
        try {
            // Check last update time
            const lastUpdateStr = await AsyncStorage.getItem(LAST_LOCATION_UPDATE_KEY);
            const lastUpdate = lastUpdateStr ? parseInt(lastUpdateStr, 10) : 0;
            const now = Date.now();

            if (now - lastUpdate < LOCATION_UPDATE_INTERVAL) {
                console.log('Location update skipped: within 5 minute interval');
                return;
            }

            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                console.log('Permission to access location was denied');
                return;
            }

            const location = await Location.getCurrentPositionAsync({});
            setLocation(location);

            // Update Supabase
            const { error } = await supabase.rpc('update_user_location', {
                lat: location.coords.latitude,
                lng: location.coords.longitude
            });

            if (error) {
                console.error('Error updating location:', error);
            } else {
                console.log('Location updated:', location.coords.latitude, location.coords.longitude);
                await AsyncStorage.setItem(LAST_LOCATION_UPDATE_KEY, now.toString());
            }

        } catch (error) {
            console.log('Error in location tracking:', error);
        }
    };

    useEffect(() => {
        // Update on mount
        updateLocation();

        // Optional: Update when app comes to foreground
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (nextAppState === 'active') {
                updateLocation();
            }
        });

        return () => {
            subscription.remove();
        };
    }, []);

    return location;
}
