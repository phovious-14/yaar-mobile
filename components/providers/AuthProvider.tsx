import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    logoutMobileSession,
    requestWhatsAppOtp,
    verifyWhatsAppOtp,
} from '../../lib/api/auth';
import {
    YaarRole,
    YaarSession,
    YaarUser,
    clearSession,
    getValidSession,
} from '../../lib/auth/session';

type AuthContextType = {
    user: YaarUser | null;
    session: YaarSession | null;
    isLoading: boolean;
    sendWhatsAppOtp: (phoneE164: string) => Promise<{ error?: string; debugOtp?: string; accountRole?: YaarRole }>;
    verifyWhatsAppOtp: (
        phoneE164: string,
        token: string,
        role: YaarRole,
        privacyConsentAccepted: boolean,
    ) => Promise<{ error?: string; role?: YaarRole }>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    isLoading: true,
    sendWhatsAppOtp: async () => ({ error: 'AuthProvider not mounted' }),
    verifyWhatsAppOtp: async () => ({ error: 'AuthProvider not mounted' }),
    signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<YaarSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        getValidSession()
            .then((restored) => {
                if (mounted) setSession(restored);
            })
            .catch(() => {
                if (mounted) setSession(null);
            })
            .finally(() => {
                if (mounted) setIsLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, []);

    const sendWhatsAppOtp = async (
        phoneE164: string,
    ): Promise<{ error?: string; debugOtp?: string; accountRole?: YaarRole }> => {
        try {
            const result = await requestWhatsAppOtp(phoneE164);
            return { debugOtp: result.debug_otp, accountRole: result.account_role || undefined };
        } catch (error: any) {
            return { error: error?.message || 'Failed to send WhatsApp code' };
        }
    };

    const verifyOtp = async (
        phoneE164: string,
        token: string,
        role: YaarRole,
        privacyConsentAccepted: boolean,
    ): Promise<{ error?: string; role?: YaarRole }> => {
        try {
            const verified = await verifyWhatsAppOtp({
                phone: phoneE164,
                code: token,
                role,
                privacyConsentAccepted,
            });
            setSession(verified);
            return { role: verified.user.role };
        } catch (error: any) {
            return { error: error?.message || 'Failed to verify WhatsApp code' };
        }
    };

    const signOut = async () => {
        const refreshToken = session?.refresh_token;
        setSession(null);
        await clearSession();
        if (refreshToken) {
            try {
                await logoutMobileSession(refreshToken);
            } catch {
                // Local session is already gone; remote expiry is the fallback.
            }
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user: session?.user ?? null,
                session,
                isLoading,
                sendWhatsAppOtp,
                verifyWhatsAppOtp: verifyOtp,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
