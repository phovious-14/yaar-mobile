import type { AppNotification } from '../../types';
import { mobileApi } from './mobile-client';

export async function fetchNotifications() {
    return mobileApi<{ notifications: AppNotification[]; unread_count: number }>('/notifications');
}

export async function markNotificationRead(id: string) {
    const data = await mobileApi<{ notification: AppNotification }>(`/notifications/${id}/read`, { method: 'PATCH' });
    return data.notification;
}

export async function markAllNotificationsRead() {
    return mobileApi<{ updated: number }>('/notifications/read-all', { method: 'POST' });
}
