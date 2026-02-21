import { Profile } from '../../types';
import { supabase } from '../supabase';
import { checkRateLimit } from '../utils/rate-limiter';
import { generateReferralCode } from '../utils/referral';

export async function fetchProfile(id: string) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

    if (error && error.code !== 'PGRST116') {
        throw error;
    }

    return data as Profile | null;
}

export async function createProfile(profile: Profile) {
    // Generate referral code if not provided
    const profileWithCode = {
        ...profile,
        referral_code: profile.referral_code || generateReferralCode()
    };

    const { data, error } = await supabase
        .from('profiles')
        .insert([profileWithCode])
        .select()
        .single();

    if (error) throw error;
    return data as Profile;
}

export async function updateProfile(id: string, updates: Partial<Profile>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');
    if (user.id !== id) throw new Error('Not authorized to update this profile');

    if (!checkRateLimit(`update-profile-${user.id}`, 10000)) {
        throw new Error('RATE_LIMIT_SILENT');
    }

    const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data as Profile;
}

export async function updatePushToken(userId: string, token: string) {
    const { error } = await supabase
        .from('profiles')
        .update({ expo_push_token: token })
        .eq('id', userId);

    if (error) {
        console.error('Error updating push token:', error);
        // Don't throw, just log. Setup shouldn't block app usage.
    }
}

export async function incrementReputation(userId: string, amount: number) {
    const { data: p } = await supabase.from('profiles').select('reputation').eq('id', userId).single();
    const current = p?.reputation || 0;
    const { error } = await supabase.from('profiles').update({ reputation: current + amount }).eq('id', userId);
    if (error) throw error;
}

export async function fetchUserDropStats(userId: string) {
    if (!checkRateLimit(`user-drop-stats-${userId}`, 2000, true)) {
        return null;
    }

    const [totalRes, completedRes] = await Promise.all([
        supabase.from('drops').select('id', { count: 'exact', head: true }).eq('host_id', userId),
        supabase.from('drops').select('id', { count: 'exact', head: true }).eq('worker_id', userId).eq('status', 'completed'),
    ]);

    return { totalPosted: totalRes.count ?? 0, totalCompleted: completedRes.count ?? 0 };
}

export async function incrementAura(userId: string, amount: number) {
    // Round to 2 decimal places to avoid floating point issues
    const safeAmount = Math.round(amount * 100) / 100;

    // Use RPC to bypass RLS
    const { error } = await supabase.rpc('increment_aura', {
        user_id: userId,
        amount: safeAmount
    });

    if (error) {
        console.error('Error incrementing aura:', error);
        throw error;
    }
}
