import { Profile, Referral } from '../../types';
import { supabase } from '../supabase';
import { incrementAura } from './profile';

/**
 * Activates a referral code for a new user.
 * This is a one-time action.
 */
export async function activateReferral(userId: string, code: string) {
    // 1. Check if user already activated a referral
    const { data: profile, error: pError } = await supabase
        .from('profiles')
        .select('referral_activated, id')
        .eq('id', userId)
        .single();

    if (pError) throw pError;
    if (profile.referral_activated) {
        throw new Error('Referral already activated for this account.');
    }

    // 2. Find the referrer
    const { data: referrer, error: rError } = await supabase
        .from('profiles')
        .select('id')
        .eq('referral_code', code.toUpperCase())
        .single();

    if (rError) {
        if (rError.code === 'PGRST116') throw new Error('Invalid referral code.');
        throw rError;
    }

    if (referrer.id === userId) {
        throw new Error('You cannot refer yourself.');
    }

    // 3. Create referral record and update profile status
    const { error: refError } = await supabase
        .from('referrals')
        .insert({
            referrer_id: referrer.id,
            referred_id: userId,
            status: 'active',
            aura_earned: 5 // Initial signup reward for referrer
        });

    if (refError) throw refError;

    const { error: upError } = await supabase
        .from('profiles')
        .update({ referral_activated: true })
        .eq('id', userId);

    if (upError) throw upError;

    // 4. Initial Rewards (Signup Milestone)
    // Referrer: +5 Aura, Referred: +10 Aura
    await Promise.all([
        incrementAura(referrer.id, 5),
        incrementAura(userId, 10)
    ]);

    return { success: true };
}

/**
 * Fetches the referral statistics for the current user.
 */
export async function fetchReferralStats(userId: string) {
    const { data, error } = await supabase
        .from('referrals')
        .select(`
            *,
            referred:referred_id(name, avatar_url, created_at)
        `)
        .eq('referrer_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;

    const totalAura = data.reduce((acc, curr) => acc + (curr.aura_earned || 0), 0);
    const totalInvites = data.length;

    return {
        referrals: data as (Referral & { referred: Partial<Profile> })[],
        totalAura,
        totalInvites
    };
}

/**
 * Triggered when a referred user completes their first drop/task.
 * Typically called from the backend or a specific completion handler.
 */
export async function processFirstMilestone(referredId: string) {
    const { data: referral, error } = await supabase
        .from('referrals')
        .select('*')
        .eq('referred_id', referredId)
        .eq('status', 'active')
        .single();

    if (error || !referral) return; // Not a referral or already rewarded

    // Milestone 1 Rewards: Referrer +15 Aura, Referred +30 Aura
    await Promise.all([
        incrementAura(referral.referrer_id, 15),
        incrementAura(referredId, 30),
        supabase.from('referrals').update({
            status: 'rewarded',
            aura_earned: (referral.aura_earned || 0) + 15 // Add referrer's milestone reward
        }).eq('id', referral.id)
    ]);
}

/**
 * Ensures a user has a referral code. If not, generates and assigns one.
 */
export async function ensureReferralCode(userId: string) {
    const { data: profile, error: fetchError } = await supabase
        .from('profiles')
        .select('referral_code')
        .eq('id', userId)
        .single();

    if (fetchError) throw fetchError;

    if (!profile.referral_code) {
        const newCode = (await import('../utils/referral')).generateReferralCode();
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ referral_code: newCode })
            .eq('id', userId);

        if (updateError) throw updateError;
        return newCode;
    }

    return profile.referral_code;
}
