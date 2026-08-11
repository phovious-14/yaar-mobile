import { clearSession, getValidSession, refreshSession } from '../auth/session';
import { fetchYaar } from './network';

const API_URL = process.env.EXPO_PUBLIC_YAAR_API_URL || '';

async function mobileHeaders(): Promise<Record<string, string>> {
    const session = await getValidSession();
    if (!session) throw new Error('User not authenticated');
    return {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
        'X-Yaar-User-Id': session.user.id,
        'X-Yaar-Role': session.user.role,
        'X-Yaar-Name': session.user.name || 'Yaar user',
        'X-Yaar-Phone': session.user.phone,
    };
}

export async function mobileApi<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!API_URL) {
        throw new Error('EXPO_PUBLIC_YAAR_API_URL is not configured');
    }
    let headers = await mobileHeaders();
    const url = `${API_URL.replace(/\/$/, '')}/api/v1/mobile${path}`;
    const request = (requestHeaders: Record<string, string>) => fetchYaar(url, {
        ...init,
        headers: { ...requestHeaders, ...(init.headers || {}) },
    }, { retries: (init.method || 'GET').toUpperCase() === 'GET' ? 1 : 0 });
    let response = await request(headers);
    if (response.status === 401) {
        const refreshed = await refreshSession();
        if (!refreshed) {
            await clearSession();
            throw new Error('Your session expired. Sign in again.');
        }
        headers = await mobileHeaders();
        response = await request(headers);
    }
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) {
        throw new Error(data?.detail || data?.message || `Yaar API error ${response.status}`);
    }
    return data as T;
}
