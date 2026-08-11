import { YaarRole, YaarSession, saveSession } from '../auth/session';
import { fetchYaar } from './network';

const API_URL = process.env.EXPO_PUBLIC_YAAR_API_URL || '';

async function authRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
    if (!API_URL) throw new Error('EXPO_PUBLIC_YAAR_API_URL is not configured');
    const response = await fetchYaar(
        `${API_URL.replace(/\/$/, '')}/api/v1/mobile/auth${path}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        },
    );
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) {
        throw new Error(data?.detail || `Authentication error ${response.status}`);
    }
    return data as T;
}

export type OtpRequestResult = {
    phone: string;
    delivery: 'whatsapp';
    expires_in: number;
    debug_otp?: string;
    account_role?: YaarRole | null;
};

export function requestWhatsAppOtp(
    phone: string,
    privacyConsentAccepted: boolean,
): Promise<OtpRequestResult> {
    return authRequest<OtpRequestResult>('/request-otp', {
        phone,
        privacy_consent_accepted: privacyConsentAccepted,
    });
}

export async function verifyWhatsAppOtp(input: {
    phone: string;
    code: string;
    role: YaarRole;
    name?: string;
    businessName?: string;
    privacyConsentAccepted?: boolean;
}): Promise<YaarSession> {
    const data = await authRequest<{ session: YaarSession }>('/verify-otp', {
        phone: input.phone,
        code: input.code,
        role: input.role,
        name: input.name,
        business_name: input.businessName,
        privacy_consent_accepted: input.privacyConsentAccepted === true,
    });
    await saveSession(data.session);
    return data.session;
}

export async function logoutMobileSession(refreshToken: string): Promise<void> {
    await authRequest('/logout', { refresh_token: refreshToken });
}
