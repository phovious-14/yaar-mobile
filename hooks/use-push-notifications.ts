
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { updatePushToken } from '../lib/api/profile';
import { supabase } from '../lib/supabase';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

async function registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            console.log('Failed to get push token for push notification!');
            return;
        }

        try {
            const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
            console.log('Debug: Project ID:', projectId);
            console.log('Debug: App Ownership:', Constants.appOwnership);

            if (!projectId) {
                console.log('Project ID not found - skipping push token');
                return;
            }

            // check if running in Expo Go (strict check)
            // In Dev Build, appOwnership might be 'expo' in some versions or 'guest'. 
            // Better to check for known Expo Go client specific behavior or just rely on the try/catch
            if (Constants.appOwnership === 'expo' && Constants.expoVersion) {
                // This is a rough check. If it works in dev build, we might need to remove this or make it smarter.
                // Let's comment it out for the Dev Build test to see if that was blocking it.
                console.log('Debug: Running in potential Expo Go context');
                // return; // <--- COMMMENTED OUT TO TEST DEV BUILD
            }

            const options = projectId ? { projectId } : {};
            token = (await Notifications.getExpoPushTokenAsync(options)).data;
            console.log('Debug: Token received:', token);
        } catch (e: any) {
            console.error('Error getting push token:', e);
        }
    } else {
        console.log('Must use physical device for Push Notifications');
    }

    return token;
}

export function usePushNotifications() {
    const [expoPushToken, setExpoPushToken] = useState<string | undefined>('');
    const [notification, setNotification] = useState<Notifications.Notification | undefined>(undefined);
    const notificationListener = useRef<Notifications.EventSubscription>(null);
    const responseListener = useRef<Notifications.EventSubscription>(null);

    useEffect(() => {
        let isMounted = true;

        registerForPushNotificationsAsync().then(async (token) => {
            if (isMounted) setExpoPushToken(token);

            if (token) {
                // Try saving immediately if user is already logged in
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    await updatePushToken(user.id, token);
                }
            }
        });

        // Listen for auth changes to save token when user logs in
        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session?.user) {
                // We need the latest token. Since we can't depend on 'expoPushToken' state inside 
                // this closure without re-running the effect, we fetch it or use a ref.
                // Re-fetching is safe and ensures we have it.
                const token = await registerForPushNotificationsAsync();
                if (token) {
                    await updatePushToken(session.user.id, token);
                }
            }
        });

        notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
            setNotification(notification);
        });

        responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
            const data = response.notification.request.content.data;
            const dropId = data?.dropId;
            
            if (dropId) {
                console.log('Navigating to drop:', dropId);
                router.push(`/drop/${dropId}` as any);
            }
        });

        return () => {
            isMounted = false;
            notificationListener.current && notificationListener.current.remove();
            responseListener.current && responseListener.current.remove();
            authListener.subscription.unsubscribe();
        };
    }, []);

    return {
        expoPushToken,
        notification,
    };
}
