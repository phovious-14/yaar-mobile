import { mobileApi } from './mobile-client';

export async function createSupportRequest(message: string) {
    return mobileApi<{ request_id: string; message: string; contact_email: string }>('/support-requests', {
        method: 'POST',
        body: JSON.stringify({ message }),
    });
}

export type SupportRequest = {
    id: string;
    category: string;
    channel: 'app';
    message: string;
    status: 'open' | 'in_progress' | 'waiting_for_user' | 'resolved';
    admin_response?: string | null;
    responded_at?: string | null;
    created_at: string;
    messages: {
        id: string;
        sender: 'user' | 'admin';
        message: string;
        created_at?: string | null;
    }[];
};

export async function fetchSupportRequests() {
    const result = await mobileApi<{ requests: SupportRequest[] }>('/support-requests');
    return result.requests;
}

export async function replyToSupportRequest(requestId: string, message: string) {
    return mobileApi<{ request_id: string; status: SupportRequest['status'] }>(`/support-requests/${requestId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ message }),
    });
}

export async function requestAccountDeletion(reason: string) {
    return mobileApi<{ request_id: string; message: string }>('/account/deletion-request', {
        method: 'POST',
        body: JSON.stringify({ reason }),
    });
}
