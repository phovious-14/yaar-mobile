import { mobileApi } from './mobile-client';

export type SupportChannel = 'whatsapp' | 'email';

export async function createSupportRequest(channel: SupportChannel, message: string) {
    return mobileApi<{ request_id: string; message: string; contact_email: string }>('/support-requests', {
        method: 'POST',
        body: JSON.stringify({ channel, message }),
    });
}
