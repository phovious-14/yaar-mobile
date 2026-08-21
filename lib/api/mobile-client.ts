import { clearSession, getValidSession, refreshSession } from '../auth/session';
import { fetchYaar } from './network';

const API_URL = process.env.EXPO_PUBLIC_YAAR_API_URL || '';

function apiErrorMessage(data: any, status: number): string {
    const detail = data?.detail ?? data?.message;
    if (typeof detail === 'string' && detail.trim()) return detail.trim();
    if (Array.isArray(detail)) {
        const messages = detail
            .map(item => typeof item?.msg === 'string' ? item.msg.replace(/^Value error,\s*/i, '') : '')
            .filter(Boolean);
        if (messages.length) return [...new Set(messages)].join('\n');
    }
    if (detail && typeof detail === 'object') {
        const message = detail.message || detail.error;
        if (typeof message === 'string' && message.trim()) return message.trim();
    }
    return `Yaar API error ${status}`;
}

async function responseData(response: Response) {
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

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
    const data = await responseData(response);
    if (!response.ok) {
        throw new Error(apiErrorMessage(data, response.status));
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
    const data = await responseData(response);
    if (!response.ok) throw new Error(apiErrorMessage(data, response.status));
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
