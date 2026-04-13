import { Session, User } from '@supabase/supabase-js';
import * as AuthSession from 'expo-auth-session';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { createProfile, getProfile } from '../../lib/api';
import { supabase } from '../../lib/supabase';

// Complete auth session (required for web)
WebBrowser.maybeCompleteAuthSession();

type AuthContextType = {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    isLoading: true,
    signInWithGoogle: async () => { },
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

    // Extract tokens from a redirect URL and set the Supabase session
    const extractAndSetSession = async (url: string) => {
        try {
            const parsed = new URL(url);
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
                else console.log('Session established from URL');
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
            console.log("Deep link received:", event.url);
            if (event.url.includes('access_token') || event.url.includes('auth-callback')) {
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
            // Use AuthSession.makeRedirectUri for reliable cross-platform redirect URLs
            const redirectUrl = AuthSession.makeRedirectUri({
                path: 'auth-callback',
            });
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

                console.log('Auth session result type:', result.type);

                if (result.type === 'success' && result.url) {
                    // Browser captured the redirect — extract tokens directly
                    await extractAndSetSession(result.url);
                }
                // If result.type === 'dismiss', the deep link handler above
                // will catch the redirect URL and set the session as a fallback
            }

        } catch (error) {
            console.error('Google Sign-In Trigger Error:', error);
        }
    };

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, session, isLoading, signInWithGoogle, signOut }}>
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
