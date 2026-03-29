import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { supabase } from '../supabase';

export const LOCATION_TRACKING_TASK = 'background-location-task';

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
            
            console.log(`[Background] Updating location: ${latitude}, ${longitude}`);

            try {
                // Update Supabase via RPC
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
        }
    }
});
