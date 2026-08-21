import { Profile } from '../../types';
import { logYaarEvent } from '../observability';
import { checkRateLimit } from '../utils/rate-limiter';
import { mobileApi } from './mobile-client';

export async function fetchProfile(_id: string) {
    const data = await mobileApi<{ profile: Profile }>('/me');
    return data.profile;
}

export async function updateProfile(id: string, updates: Partial<Profile>) {
    if (!checkRateLimit(`update-profile-${id}`, 1500)) throw new Error('Please wait a moment before saving again.');
    const data = await mobileApi<{ profile: Profile }>('/me', { method: 'PATCH', body: JSON.stringify(updates) });
    logYaarEvent('profile_updated', { pushToken: Boolean(updates.expo_push_token), notificationSettings: Boolean(updates.notification_frequency || updates.quiet_hours_enabled !== undefined) });
    return data.profile;
}

export async function updatePushToken(_userId: string, token: string) {
    await mobileApi('/me', { method: 'PATCH', body: JSON.stringify({ expo_push_token: token }) });
    logYaarEvent('push_token_registered');
}

export async function sendTestPushNotification() {
    return mobileApi<{ status: string; ticket_id?: string | null }>('/me/push/test', { method: 'POST' });
}
