import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert, DeviceEventEmitter, Linking } from 'react-native';
import { supabase } from '../lib/supabase';
import { LOCATION_TRACKING_TASK } from '../lib/tasks/location-task';

export function useLocationTracking() {
    const [location, setLocation] = useState<Location.LocationObject | null>(null);

    useEffect(() => {
        let subscriber: Location.LocationSubscription | null = null;
        let isMounted = true;

        const startTracking = async () => {
            try {
                // Check if Location Services are enabled globally
                const servicesEnabled = await Location.hasServicesEnabledAsync();
                if (!servicesEnabled) {
                    Alert.alert(
                        "GPS Disabled",
                        "Location services are turned off. Please enable GPS to receive proximity alerts for missions near you.",
                        [
                            { text: "Cancel", style: "cancel" },
                            { text: "Open Settings", onPress: () => Linking.openSettings() }
                        ]
                    );
                    return;
                }
                // 1. Request Foreground Permissions
                const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();
                if (fgStatus !== 'granted') {
                    console.warn('Foreground location permission denied');
                    return;
                }

                // Get initial location immediately for UI
                const initialLoc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                if (isMounted) setLocation(initialLoc);

                // 2. Start Foreground Watcher (with API Throttling)
                let lastSyncTime = 0;
                let lastSyncCoords = { lat: 0, lng: 0 };

                subscriber = await Location.watchPositionAsync(
                    {
                        accuracy: Location.Accuracy.Balanced,
                        distanceInterval: 150, // Request HW updates every 150m
                        timeInterval: 60000,    // Or every 1 minute
                    },
                    (newLoc) => {
                        if (isMounted) setLocation(newLoc);

                        const now = Date.now();
                        const distMoved = lastSyncCoords.lat === 0 ? 999 :
                            Math.sqrt(
                                Math.pow(newLoc.coords.latitude - lastSyncCoords.lat, 2) +
                                Math.pow(newLoc.coords.longitude - lastSyncCoords.lng, 2)
                            ) * 111000; // Rough meters calculation

                        // Only sync if moved > 150m OR > 15 min (900,000ms) since last sync
                        if (distMoved > 150 || (now - lastSyncTime) > 900000) {
                            lastSyncTime = now;
                            lastSyncCoords = { lat: newLoc.coords.latitude, lng: newLoc.coords.longitude };

                            const syncLoc = async () => {
                                const { error: rpcError } = await supabase.rpc('update_user_location', {
                                    lat: newLoc.coords.latitude,
                                    lng: newLoc.coords.longitude
                                });
                                if (rpcError) console.error('Foreground RPC sync failed:', rpcError);
                            };
                            syncLoc();
                        }
                    }
                );

                // 3. Request Background Permissions (Crucial for "Sleep/Closed" state)
                const storedEnabled = await import('@react-native-async-storage/async-storage').then(m => m.default.getItem('@yaar_tracking_enabled'));
                const isTrackingEnabled = storedEnabled === null ? false : storedEnabled === 'true';

                if (isTrackingEnabled) {
                    const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
                    if (bgStatus === 'granted') {
                        await Location.startLocationUpdatesAsync(LOCATION_TRACKING_TASK, {
                            accuracy: Location.Accuracy.Balanced,
                            distanceInterval: 150,
                            timeInterval: 60000,
                            showsBackgroundLocationIndicator: true,
                            foregroundService: {
                                notificationTitle: "Yaar Tracking Active",
                                notificationBody: "Monitoring for mission drops within 5 km...",
                                notificationColor: "#FF5733"
                            }
                        });
                        console.log('Background location task registered successfully.');
                    } else {
                        console.warn('Background location permission denied. System will not track while sleep/closed.');
                    }
                } else {
                    // Ensure task is stopped if disabled
                    const isStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TRACKING_TASK);
                    if (isStarted) {
                        await Location.stopLocationUpdatesAsync(LOCATION_TRACKING_TASK);
                        console.log('Background tracking task stopped (User Opt-out).');
                    }
                }

            } catch (error) {
                console.error('Error starting location tracking:', error);
            }
        };

        startTracking();

        // 4. Register Listener for immediate toggle updates
        const eventSub = DeviceEventEmitter.addListener('yaar_tracking_preference_changed', () => {
            console.log('Tracking preference changed - re-evaluating...');
            startTracking();
        });

        return () => {
            isMounted = false;
            if (subscriber) subscriber.remove();
            eventSub.remove();
        };
    }, []);

    return location;
}
