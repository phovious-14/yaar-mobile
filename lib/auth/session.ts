import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { fetchYaar } from '../api/network';

export type YaarRole = 'buyer' | 'supplier';

export type YaarUser = {
    id: string;
    phone: string;
    name?: string | null;
    role: YaarRole;
    user_metadata: {
        full_name?: string | null;
        name?: string | null;
        role: YaarRole;
        avatar_url?: string;
    };
    email?: string | null;
};

export type YaarSession = {
    access_token: string;
    refresh_token: string;
    expires_at: number;
    token_type: 'bearer';
    user: YaarUser;
};

const API_URL = process.env.EXPO_PUBLIC_YAAR_API_URL || '';
const LEGACY_SESSION_KEY = 'yaar.mobile.session';
const API_SCOPE = API_URL.includes('yaar-backend-staging') ? 'staging' : API_URL.includes('yaar-backend-') ? 'production' : 'unknown';
const SESSION_KEY = `${LEGACY_SESSION_KEY}.${API_SCOPE}`;
let refreshPromise: Promise<YaarSession | null> | null = null;

async function readKey(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return AsyncStorage.getItem(key);
    return SecureStore.getItemAsync(key);
}

async function removeKey(key: string): Promise<void> {
    if (Platform.OS === 'web') {
        await AsyncStorage.removeItem(key);
        return;
    }
    await SecureStore.deleteItemAsync(key);
}

async function readValue(): Promise<string | null> {
    const scoped = await readKey(SESSION_KEY);
    if (scoped || API_SCOPE !== 'staging') return scoped;
    const legacy = await readKey(LEGACY_SESSION_KEY);
    if (!legacy) return null;
    await writeValue(legacy);
    await removeKey(LEGACY_SESSION_KEY);
    return legacy;
}

async function writeValue(value: string): Promise<void> {
    if (Platform.OS === 'web') {
        await AsyncStorage.setItem(SESSION_KEY, value);
        return;
    }
    await SecureStore.setItemAsync(SESSION_KEY, value, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
}

async function deleteValue(): Promise<void> {
    await removeKey(SESSION_KEY);
    if (API_SCOPE === 'staging') await removeKey(LEGACY_SESSION_KEY);
}

export async function getStoredSession(): Promise<YaarSession | null> {
    const raw = await readValue();
    if (!raw) return null;
    try {
        return JSON.parse(raw) as YaarSession;
    } catch {
        await deleteValue();
        return null;
    }
}

export async function saveSession(session: YaarSession): Promise<void> {
    await writeValue(JSON.stringify(session));
}

export async function clearSession(): Promise<void> {
    await deleteValue();
}

async function performRefresh(): Promise<YaarSession | null> {
    const stored = await getStoredSession();
    if (!stored?.refresh_token || !API_URL) {
        await clearSession();
        return null;
    }
    const response = await fetchYaar(
        `${API_URL.replace(/\/$/, '')}/api/v1/mobile/auth/refresh`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: stored.refresh_token }),
        },
    );
    if (!response.ok) {
        if ([400, 401, 403].includes(response.status)) {
            await clearSession();
            return null;
        }
        throw new Error('Yaar is temporarily unavailable. Try again shortly.');
    }
    const data = await response.json();
    const session = data.session as YaarSession;
    await saveSession(session);
    return session;
}

export async function refreshSession(): Promise<YaarSession | null> {
    if (!refreshPromise) {
        refreshPromise = performRefresh().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
}

export async function getValidSession(): Promise<YaarSession | null> {
    const session = await getStoredSession();
    if (!session) return null;
    if (session.expires_at > Math.floor(Date.now() / 1000) + 30) return session;
    try {
        return await refreshSession();
    } catch {
        // Keep identity available so screens can show a retry state during temporary outages.
        return session;
    }
}
