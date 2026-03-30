import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { supabase } from '../supabase';

export const LOCATION_TRACKING_TASK = 'background-location-task';

let lastBackgroundSyncTime = 0;
let lastBackgroundCoords = { lat: 0, lng: 0 };

TaskManager.defineTask(LOCATION_TRACKING_TASK, async ({ data, error }: any) => {
    if (error) {
        console.error('Background Location Task Error:', error.message);
        return;
    }
    if (data) {
        const { locations } = data as { locations: Location.LocationObject[] };
        if (locations && locations.length > 0) {
            const location = locations[0];
            const { latitude, longitude } = location.coords;
            const now = Date.now();

            // Calculate distance moved
            const distMoved = lastBackgroundCoords.lat === 0 ? 999 : 
                Math.sqrt(
                    Math.pow(latitude - lastBackgroundCoords.lat, 2) + 
                    Math.pow(longitude - lastBackgroundCoords.lng, 2)
                ) * 111000;

            // Only sync if moved > 150m OR > 15 min since last sync
            if (distMoved > 150 || (now - lastBackgroundSyncTime) > 900000) {
                console.log(`[Background] THRESHOLD MET: Syncing location: ${latitude}, ${longitude}`);
                
                lastBackgroundSyncTime = now;
                lastBackgroundCoords = { lat: latitude, lng: longitude };

                try {
                    const { error: rpcError } = await supabase.rpc('update_user_location', {
                        lat: latitude,
                        lng: longitude
                    });

                    if (rpcError) {
                        console.error('Error updating background location in Supabase:', rpcError);
                    }
                } catch (err) {
                    console.error('Failed to run background location RPC:', err);
                }
            } else {
                console.log(`[Background] Throttled: User moved only ${Math.round(distMoved)}m`);
            }
        }
    }
});
