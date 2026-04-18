import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { createProfile, getProfile } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { toast } from './ToastProvider';

// Complete auth session (required for web)
WebBrowser.maybeCompleteAuthSession();

type AuthContextType = {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
    signInWithGoogle: () => Promise<void>;
    sendPhoneOtp: (phoneE164: string) => Promise<{ error?: string }>;
    verifyPhoneOtp: (phoneE164: string, token: string) => Promise<{ error?: string }>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    isLoading: true,
    signInWithGoogle: async () => { },
    sendPhoneOtp: async () => ({ error: 'AuthProvider not mounted' }),
    verifyPhoneOtp: async () => ({ error: 'AuthProvider not mounted' }),
    signOut: async () => { },
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const ensureProfile = async (user: User) => {
        try {
            const profile = await getProfile(user.id);
            if (!profile) {
                console.log("Creating new profile for:", user.id);
                await createProfile({
                    id: user.id,
                    name: user.user_metadata.full_name || user.email?.split('@')[0] || 'User',
                    avatar_url: user.user_metadata.avatar_url,
                    is_marquee: false,
                });
            }
        } catch (error) {
            console.error('Error ensuring profile:', error);
        }
    };

    // Attempt once per device per user: migrate Drops created anonymously via web/WhatsApp
    // (matched by phone/email in auth.users) onto this user_id. Flag is only set on a
    // clean response so transient failures retry on next session load.
    const tryClaimAnonymousDrops = async (user: User) => {
        const flagKey = `yaar:claimed-anonymous-drops:${user.id}`;
        try {
            const already = await AsyncStorage.getItem(flagKey);
            if (already) return;

            const { data, error } = await supabase.rpc('claim_anonymous_drops', {
                p_user_id: user.id,
            });
            if (error) {
                console.error('claim_anonymous_drops error:', error);
                return;
            }

            const count = typeof data === 'number' ? data : 0;
            if (count > 0) {
                toast.info(`We found ${count} earlier request${count === 1 ? '' : 's'} — they're now in your account`);
            }

            await AsyncStorage.setItem(flagKey, '1');
        } catch (err) {
            console.error('claim_anonymous_drops threw:', err);
        }
    };

    // Extract session from OAuth redirect URL
    const extractAndSetSession = async (url: string) => {
        try {
            const parsed = new URL(url);

            // PKCE flow: Supabase returns a `code` in query params
            const code = parsed.searchParams?.get('code')
                || new URLSearchParams(parsed.search).get('code');

            if (code) {
                const { error } = await supabase.auth.exchangeCodeForSession(code);
                if (error) console.error('Error exchanging code:', error);
                else console.log('Session established via code exchange');
                return true;
            }

            // Implicit flow fallback: tokens in URL hash
            const params = new URLSearchParams(
                parsed.hash ? parsed.hash.replace('#', '?') : parsed.search
            );
            const access_token = params.get('access_token');
            const refresh_token = params.get('refresh_token');

            if (access_token && refresh_token) {
                const { error } = await supabase.auth.setSession({
                    access_token,
                    refresh_token,
                });
                if (error) console.error('Error setting session:', error);
                else console.log('Session established from tokens');
                return true;
            }
        } catch (e) {
            console.error('Error extracting session from URL:', e);
        }
        return false;
    };

    // Handle deep links (return from auth) — fallback for when openAuthSessionAsync returns 'dismiss'
    useEffect(() => {
        const handleDeepLink = async (event: { url: string }) => {
            if (event.url.includes('code=') || event.url.includes('access_token') || event.url.includes('auth-callback')) {
                await extractAndSetSession(event.url);
            }
        };

        const subscription = Linking.addEventListener('url', handleDeepLink);
        return () => subscription.remove();
    }, []);

    useEffect(() => {
        // Load session - handles session recovery
        const loadSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setSession(session);
            setUser(session?.user ?? null);
            setIsLoading(false);

            if (session?.user) {
                ensureProfile(session.user);
                tryClaimAnonymousDrops(session.user);
            }
        };

        loadSession();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setSession(session);
                setUser(session?.user ?? null);
                setIsLoading(false);

                if (session?.user) {
                    ensureProfile(session.user);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        try {
            const redirectUrl = Linking.createURL('/auth-callback');
            console.log('Redirect URL:', redirectUrl);

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: redirectUrl,
                    skipBrowserRedirect: true,
                },
            });

            if (error) throw error;

            if (data?.url) {
                const result = await WebBrowser.openAuthSessionAsync(
                    data.url,
                    redirectUrl
                );

                if (result.type === 'success' && result.url) {
                    await extractAndSetSession(result.url);
                }
            }

        } catch (error) {
            console.error('Google Sign-In Trigger Error:', error);
        }
    };

    const sendPhoneOtp = async (phoneE164: string): Promise<{ error?: string }> => {
        try {
            const { error } = await supabase.auth.signInWithOtp({ phone: phoneE164 });
            if (error) return { error: error.message };
            return {};
        } catch (e: any) {
            return { error: e?.message || 'Failed to send OTP' };
        }
    };

    const verifyPhoneOtp = async (phoneE164: string, token: string): Promise<{ error?: string }> => {
        try {
            const { error } = await supabase.auth.verifyOtp({
                phone: phoneE164,
                token,
                type: 'sms',
            });
            if (error) return { error: error.message };
            return {};
        } catch (e: any) {
            return { error: e?.message || 'Failed to verify OTP' };
        }
    };

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, session, isLoading, signInWithGoogle, sendPhoneOtp, verifyPhoneOtp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
