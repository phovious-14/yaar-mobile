import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useAuth } from '../components/providers/AuthProvider';
import { sendTestPushNotification, updatePushToken } from '../lib/api/profile';
import { logYaarEvent } from '../lib/observability';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

async function getPushToken(requestPermission: boolean) {
    if (!Device.isDevice) throw new Error('Push notifications require a physical device.');
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('work', {
            name: 'Sourcing updates',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 200, 150, 200],
            lightColor: '#F4511E',
        });
    }
    let permission = await Notifications.getPermissionsAsync();
    if (permission.status !== 'granted' && requestPermission) permission = await Notifications.requestPermissionsAsync();
    if (permission.status !== 'granted') {
        if (!permission.canAskAgain) throw new Error('Notifications are blocked. Enable them in your phone settings.');
        return null;
    }
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) throw new Error('This Yaar build is not linked to its Expo project.');
    return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

export async function enablePushNotifications(userId: string) {
    const token = await getPushToken(true);
    if (!token) return false;
    await updatePushToken(userId, token);
    await sendTestPushNotification();
    return true;
}

function openNotification(data: Record<string, unknown>) {
    const path = data?.path;
    if (typeof path === 'string' && path.startsWith('/')) {
        router.push(path as never);
        return;
    }
    if (data?.event === 'support_response') {
        router.push('/support' as never);
        return;
    }
    const inquiryId = data?.inquiryId || data?.inquiry_id;
    const routeId = data?.routeId || data?.route_id;
    const persona = data?.persona || data?.role;
    if (persona === 'supplier' && typeof routeId === 'string' && routeId) {
        router.push(`/supplier/lead/${routeId}` as any);
        return;
    }
    if (typeof inquiryId === 'string' && inquiryId) {
        router.push(`/buyer/request/${inquiryId}` as any);
    }
}

export function usePushNotifications() {
    const { user } = useAuth();

    useEffect(() => {
        if (!user) return;
        getPushToken(true)
            .then(token => token ? updatePushToken(user.id, token) : undefined)
            .catch(error => logYaarEvent('push_registration_failed', { message: error instanceof Error ? error.message : 'unknown' }));
    }, [user]);

    useEffect(() => {
        if (!user) return;
        Notifications.getLastNotificationResponseAsync()
            .then(response => response ? openNotification(response.notification.request.content.data) : undefined)
            .catch(() => undefined);

        const response = Notifications.addNotificationResponseReceivedListener(event => {
            openNotification(event.notification.request.content.data);
        });
        const token = Platform.OS === 'web' ? null : Notifications.addPushTokenListener(() => {
            getPushToken(false)
                .then(next => next ? updatePushToken(user.id, next) : undefined)
                .catch(() => undefined);
        });
        return () => {
            response.remove();
            token?.remove();
        };
    }, [user]);
}
