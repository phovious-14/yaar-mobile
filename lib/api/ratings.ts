import { Rating } from '../../types';
import { supabase } from '../supabase';
import { checkRateLimit } from '../utils/rate-limiter';

/**
 * Submit a rating for a drop. Also updates ratee's reputation.
 */
export async function submitRating(
    dropId: string,
    rateeId: string,
    rating: number,
    comment?: string
): Promise<Rating> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    if (!checkRateLimit(`submit-rating-${user.id}`, 5000)) {
        throw new Error('Please wait before submitting another rating');
    }

    if (rating < 1 || rating > 5) throw new Error('Rating must be between 1 and 5');

    // Check if already rated
    const { data: existing } = await supabase
        .from('ratings')
        .select('id')
        .eq('drop_id', dropId)
        .eq('rater_id', user.id)
        .maybeSingle();

    if (existing) throw new Error('You have already rated this drop');

    // Insert rating
    const { data, error } = await supabase
        .from('ratings')
        .insert({
            drop_id: dropId,
            rater_id: user.id,
            ratee_id: rateeId,
            rating,
            comment: comment?.trim() || null,
        })
        .select()
        .single();

    if (error) throw error;

    // Update ratee's reputation (weighted average approach)
    try {
        const { data: allRatings } = await supabase
            .from('ratings')
            .select('rating')
            .eq('ratee_id', rateeId);

        if (allRatings && allRatings.length > 0) {
            const avg = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
            const reputation = Math.round(avg * 10) / 10; // e.g. 4.3
            await supabase.from('profiles').update({ reputation }).eq('id', rateeId);
        }
    } catch (e) {
        console.error('Failed to update reputation:', e);
    }

    return data as Rating;
}

/**
 * Check if the current user has already rated a specific drop.
 */
export async function hasUserRated(dropId: string): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    if (!checkRateLimit(`check-rated-${dropId}`, 2000, true)) {
        return false;
    }

    const { data } = await supabase
        .from('ratings')
        .select('id')
        .eq('drop_id', dropId)
        .eq('rater_id', user.id)
        .maybeSingle();

    return !!data;
}

/**
 * Fetch all ratings for a specific drop.
 */
export async function fetchDropRatings(dropId: string): Promise<Rating[]> {
    const { data, error } = await supabase
        .from('ratings')
        .select('*, rater:profiles!ratings_rater_id_fkey(name, avatar_url)')
        .eq('drop_id', dropId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Rating[];
}

/**
 * Fetch average rating for a user.
 */
export async function fetchUserAverageRating(userId: string): Promise<{ average: number; count: number } | null> {
    if (!checkRateLimit(`avg-rating-${userId}`, 2000, true)) {
        return null;
    }

    const { data, error } = await supabase
        .from('ratings')
        .select('rating')
        .eq('ratee_id', userId);

    if (error || !data || data.length === 0) return null;

    const avg = data.reduce((sum, r) => sum + r.rating, 0) / data.length;
    return { average: Math.round(avg * 10) / 10, count: data.length };
}

/**
 * Fetch ratings received by a user.
 */
export async function fetchUserRatings(userId: string): Promise<Rating[]> {
    const { data, error } = await supabase
        .from('ratings')
        .select('*') // No rater join needed if anonymous
        .eq('ratee_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

    if (error) throw error;
    return data as Rating[];
}
