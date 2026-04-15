import { Application } from '../../types';
import { supabase } from '../supabase';
import { checkRateLimit } from '../utils/rate-limiter';
import { notifyApplicationCreated } from './moderation';

export async function applyToDrop(dropId: string, message?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    if (!checkRateLimit(`apply-drop-${user.id}`, 5000)) {
        throw new Error('RATE_LIMIT_SILENT');
    }

    // Check if user is the host AND if drop is expired
    const { data: drop, error: dropError } = await supabase
        .from('drops')
        .select('host_id, scheduled_at, status')
        .eq('id', dropId)
        .single();

    if (dropError) throw dropError;
    if (drop?.host_id === user.id) {
        throw new Error('You cannot apply to your own drop');
    }
    if (drop?.status === 'open' && drop?.scheduled_at && new Date(new Date(drop.scheduled_at).getTime() + 3600000) < new Date()) {
        throw new Error('This drop has expired');
    }

    const { data, error } = await supabase
        .from('applications')
        .insert([{
            drop_id: dropId,
            seeker_id: user.id,
            message,
            status: 'pending'
        }])
        .select()
        .single();

    if (error) throw error;

    // Fire-and-forget: notify the host about the new application
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token && data?.id) {
        notifyApplicationCreated(data.id, session.access_token);
    }

    return data;
}

export async function fetchDropApplications(dropId: string): Promise<Application[]> {
    const { data, error } = await supabase
        .from('applications')
        .select(`*, seeker:profiles(*)`)
        .eq('drop_id', dropId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Application[];
}

export async function fetchMyApplications(): Promise<Application[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
        .from('applications')
        .select(`*, drop:drops(*, host:profiles!drops_host_id_fkey(*))`)
        .eq('seeker_id', user.id)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data as any as Application[];
}

export async function withdrawApplication(applicationId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Verify ownership
    const { data: app, error: fetchError } = await supabase
        .from('applications')
        .select('seeker_id')
        .eq('id', applicationId)
        .single();

    if (fetchError) throw fetchError;
    if (app?.seeker_id !== user.id) throw new Error('Not authorized to withdraw this application');

    const { error } = await supabase
        .from('applications')
        .delete()
        .eq('id', applicationId);

    if (error) throw error;
}

export async function checkIfApplied(dropId: string): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
        .from('applications')
        .select('id')
        .eq('drop_id', dropId)
        .eq('seeker_id', user.id)
        .maybeSingle();

    if (error) return false;
    return !!data;
}

export async function acceptApplicant(dropId: string, seekerId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Verify host ownership of the drop
    const { data: drop, error: fetchError } = await supabase
        .from('drops')
        .select('host_id')
        .eq('id', dropId)
        .single();

    if (fetchError) throw fetchError;
    if (drop?.host_id !== user.id) throw new Error('Not authorized to accept applicants for this drop');

    const { error: dropError } = await supabase
        .from('drops')
        .update({ status: 'active', worker_id: seekerId })
        .eq('id', dropId);

    if (dropError) throw dropError;

    const { error: appError } = await supabase
        .from('applications')
        .update({ status: 'accepted' })
        .eq('drop_id', dropId)
        .eq('seeker_id', seekerId);

    if (appError) throw appError;
}
