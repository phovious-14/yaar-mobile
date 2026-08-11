import { clearSession, getValidSession, refreshSession } from '../auth/session';
import { fetchYaar } from './network';

const API_URL = process.env.EXPO_PUBLIC_YAAR_API_URL || '';

async function mobileHeaders(json = true): Promise<Record<string, string>> {
    const session = await getValidSession();
    if (!session) throw new Error('User not authenticated');
    const headers: Record<string, string> = {
        Authorization: `Bearer ${session.access_token}`,
        'X-Yaar-User-Id': session.user.id,
        'X-Yaar-Role': session.user.role,
        'X-Yaar-Name': session.user.name || 'Yaar user',
        'X-Yaar-Phone': session.user.phone,
    };
    if (json) headers['Content-Type'] = 'application/json';
    return headers;
}

export function mobileApiUrl(path: string) {
    if (!API_URL) throw new Error('EXPO_PUBLIC_YAAR_API_URL is not configured');
    return `${API_URL.replace(/\/$/, '')}${path.startsWith('/api/') ? path : `/api/v1/mobile${path}`}`;
}

export async function mobileApi<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!API_URL) {
        throw new Error('EXPO_PUBLIC_YAAR_API_URL is not configured');
    }
    let headers = await mobileHeaders();
    const url = mobileApiUrl(path);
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

export async function mobileUpload<T>(path: string, body: FormData): Promise<T> {
    let headers = await mobileHeaders(false);
    const url = mobileApiUrl(path);
    const request = (requestHeaders: Record<string, string>) => fetchYaar(url, {
        method: 'POST',
        headers: requestHeaders,
        body,
    }, { retries: 0 });
    let response = await request(headers);
    if (response.status === 401) {
        const refreshed = await refreshSession();
        if (!refreshed) {
            await clearSession();
            throw new Error('Your session expired. Sign in again.');
        }
        headers = await mobileHeaders(false);
        response = await request(headers);
    }
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) throw new Error(data?.detail || data?.message || `Yaar API error ${response.status}`);
    return data as T;
}

export async function mobileAssetSource(contentPath: string) {
    const session = await getValidSession();
    if (!session) throw new Error('User not authenticated');
    return {
        uri: mobileApiUrl(contentPath),
        headers: { Authorization: `Bearer ${session.access_token}` },
    };
}
