import { Drop } from '../../types';
import { supabase } from '../supabase';
import { checkRateLimit } from '../utils/rate-limiter';
import { notifyDropCreated, recomputeBehavioralEmbedding } from './moderation';

export type CreateDropParams = Omit<Drop, 'id' | 'created_at' | 'host' | 'status'>;

export async function createDrop(dropData: CreateDropParams) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    if (!checkRateLimit(`create-drop-${user.id}`, 30000)) {
        throw new Error('RATE_LIMIT_SILENT');
    }

    const { data, error } = await supabase
        .from('drops')
        .insert([
            {
                ...dropData,
                host_id: user.id,
                status: 'open',
                paid: false,
            }
        ])
        .select()
        .single();

    if (error) throw error;

    // Fire-and-forget: notify nearby seekers about the new drop
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token && data?.id) {
        notifyDropCreated(data.id, session.access_token);
    }

    return data as Drop;
}

export async function fetchDropById(id: string): Promise<Drop> {
    const { data, error } = await supabase
        .from('drops')
        .select(`*, host:profiles!drops_host_id_fkey(*)`)
        .eq('id', id)
        .single();

    if (error) throw error;
    return data as Drop;
}

export async function fetchMyDrops(): Promise<Drop[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    if (!checkRateLimit(`fetch-my-drops-${user.id}`, 5000)) {
        return [];
    }

    const { data, error } = await supabase
        .from('drops')
        .select(`*, host:profiles!drops_host_id_fkey(*)`)
        .eq('host_id', user.id)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as any as Drop[];
}

export async function updateDropStatus(id: string, status: Drop['status']): Promise<Drop> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Verify ownership
    const { data: drop, error: fetchError } = await supabase
        .from('drops')
        .select('host_id')
        .eq('id', id)
        .single();

    if (fetchError) throw fetchError;
    if (drop?.host_id !== user.id) throw new Error('Not authorized to update this drop');

    const { data, error } = await supabase
        .from('drops')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data as Drop;
}

export async function updateDropPaid(id: string, paid: boolean): Promise<Drop> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Verify ownership
    const { data: drop, error: fetchError } = await supabase
        .from('drops')
        .select('host_id, paid, bounty, worker_id')
        .eq('id', id)
        .single();

    if (fetchError) throw fetchError;
    if (drop?.host_id !== user.id) throw new Error('Not authorized to update this drop');

    const { data, error } = await supabase
        .from('drops')
        .update({ paid })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;

    // Referral Milestone: 1st task completion
    if (paid && !drop.paid && drop.worker_id) {
        try {
            const { processFirstMilestone } = require('./referrals');
            await processFirstMilestone(drop.worker_id);
        } catch (err) {
            console.error('Error processing referral milestone:', err);
        }

        // Fire-and-forget: recompute worker's behavioral embedding after completion
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
            recomputeBehavioralEmbedding(session.access_token);
        }
    }

    return data as Drop;
}

export async function updateDrop(id: string, dropData: Partial<CreateDropParams>): Promise<Drop> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Verify ownership
    const { data: drop, error: fetchError } = await supabase
        .from('drops')
        .select('host_id')
        .eq('id', id)
        .single();

    if (fetchError) throw fetchError;
    if (drop?.host_id !== user.id) throw new Error('Not authorized to update this drop');

    const { data, error } = await supabase
        .from('drops')
        .update(dropData)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data as Drop;
}

export interface FetchDropsParams {
    location?: { lat: number; lng: number; radiusKm?: number };
    search?: string;
    type?: string;
    page?: number;
    limit?: number;
}

export async function fetchDrops({ location, search, type, page = 0, limit = 10 }: FetchDropsParams = {}) {
    // Rate limit removed to allow rapid filter switching. React Query handles deduping.


    // Subtract 1 hour to allow drops to remain visible for 1 hour after scheduled time
    const now = new Date(Date.now() - 3600000).toISOString();

    let query = supabase
        .from('drops')
        .select(`*, host:profiles!drops_host_id_fkey(*)`, { count: 'exact' })
        .eq('status', 'open')
        .or(`scheduled_at.is.null,scheduled_at.gte.${now}`)
        .order('scheduled_at', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: false });

    if (type && type !== 'all') {
        query = query.or(`type.eq.${type},dynamic_category.eq.${type}`);
    }

    if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`;
        // Search in title, description, location, AND dynamic_category
        // Note: For tags (array), exact containment is easier via Supabase, but partial text fields are handled here.
        query = query.or(`title.ilike.${searchTerm},description.ilike.${searchTerm},location_name.ilike.${searchTerm},dynamic_category.ilike.${searchTerm}`);
    }

    if (location) {
        const { lat, lng, radiusKm = 5 } = location;
        const latDelta = radiusKm / 111;
        const lngDelta = radiusKm / (111 * Math.cos(lat * (Math.PI / 180)));

        const minLat = lat - latDelta;
        const maxLat = lat + latDelta;
        const minLng = lng - lngDelta;
        const maxLng = lng + lngDelta;

        query = query
            .gte('location_lat', minLat)
            .lte('location_lat', maxLat)
            .gte('location_lng', minLng)
            .lte('location_lng', maxLng);
    }

    // Pagination
    const from = page * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query.range(from, to);

    if (error) throw error;
    return { data: data as any as Drop[], count };
}

export async function seedDrops(lat: number, lng: number) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const dropsToCreate = [];
    const types: Array<'Work' | 'Instant' | 'Hire' | 'Dating'> = ['Work', 'Instant', 'Hire', 'Dating'];
    const titles: Record<string, string[]> = {
        Work: ['Fix Leaky Tap', 'Move Furniture', 'Paint Room', 'Grocery Run'],
        Instant: ['Walk My Dog', 'Deliver Package', 'Pick Up Laundry', 'Quick Errand'],
        Hire: ['Full-Stack Dev', 'Delivery Driver', 'Social Media Manager', 'Cook Needed'],
        Dating: ['Coffee Chat', 'Study Buddy', 'Gym Partner', 'Weekend Hangout'],
    };
    const tagMap: Record<string, string[]> = {
        Work: ['plumbing', 'cleaning', 'moving', 'electric'],
        Instant: ['delivery', 'errand', 'pet-care', 'quick'],
        Hire: ['tech', 'driving', 'marketing', 'cooking'],
        Dating: ['social', 'fitness', 'study', 'hangout'],
    };

    for (let i = 0; i < 10; i++) {
        const latOffset = (Math.random() - 0.5) * 0.04;
        const lngOffset = (Math.random() - 0.5) * 0.04;
        const type = types[i % types.length];
        const typeTitles = titles[type];
        const typeTags = tagMap[type];

        dropsToCreate.push({
            title: typeTitles[Math.floor(Math.random() * typeTitles.length)],
            description: `${type} drop — looking for help near your area.`,
            bounty: Math.floor(Math.random() * 500) + 50,
            currency: 'INR',
            location_lat: lat + latOffset,
            location_lng: lng + lngOffset,
            type,
            host_id: user.id,
            status: 'open',
            paid: false,
            location_name: 'Nearby',
            tags: [typeTags[Math.floor(Math.random() * typeTags.length)], typeTags[(Math.floor(Math.random() * typeTags.length) + 1) % typeTags.length]],
        });
    }

    const { error } = await supabase.from('drops').insert(dropsToCreate);
    if (error) throw error;
}
// Renamed from confirmExchange to indicate it only updates stats now
export async function confirmExchangeStats(hostId: string, workerId: string, bounty: number) {
    const { error } = await supabase.rpc('confirm_exchange', {
        p_host_id: hostId,
        p_worker_id: workerId,
        p_bounty: bounty,
    });

    if (error) throw error;
}

export interface FetchShopLeadsParams {
    catalog: string[];
    location?: { lat: number; lng: number; radiusKm?: number };
    page?: number;
    limit?: number;
}

export async function fetchShopLeads({ catalog, location, page = 0, limit = 10 }: FetchShopLeadsParams) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || catalog.length === 0) return { data: [], count: 0 };

    // Shop Leads are open drops that match ANY of the shop's catalog tags
    const now = new Date(Date.now() - 3600000).toISOString();

    let query = supabase
        .from('drops')
        .select(`*, host:profiles!drops_host_id_fkey(*)`, { count: 'exact' })
        .eq('status', 'open')
        .neq('host_id', user.id)
        .or(`scheduled_at.is.null,scheduled_at.gte.${now}`)
        .order('created_at', { ascending: false });

    // AI Synergy Match: We check if the Shop's catalog overlaps with either:
    // 1. Manual user tags
    // 2. AI-extracted skills_required
    // 3. AI-extracted dynamic_category
    const formattedCatalogArray = '{' + catalog.map(c => `"${c}"`).join(',') + '}';
    const formattedCatalogList = '(' + catalog.map(c => `"${c}"`).join(',') + ')';
    
    query = query.or(`tags.ov.${formattedCatalogArray},skills_required.ov.${formattedCatalogArray},dynamic_category.in.${formattedCatalogList}`);

    if (location) {
        const { lat, lng, radiusKm = 5 } = location;
        const latDelta = radiusKm / 111;
        const lngDelta = radiusKm / (111 * Math.cos(lat * (Math.PI / 180)));

        const minLat = lat - latDelta;
        const maxLat = lat + latDelta;
        const minLng = lng - lngDelta;
        const maxLng = lng + lngDelta;

        query = query
            .gte('location_lat', minLat)
            .lte('location_lat', maxLat)
            .gte('location_lng', minLng)
            .lte('location_lng', maxLng);
    }

    const from = page * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query.range(from, to);

    if (error) throw error;
    return { data: data as any as Drop[], count };
}
