import { BuyerRequestDetail, Inquiry, InquiryAttachment, SupplierLeadDetail, WeeklySourcingDigest } from '../../types';
import { getValidSession } from '../auth/session';
import { checkRateLimit } from '../utils/rate-limiter';
import { mobileApi, mobileUpload } from './mobile-client';
import { logYaarEvent } from '../observability';
import type { DeliveryGps } from '../current-delivery-location';

export type VoiceTranscription = {
    transcript: string;
    parser_text: string;
    language_code: string;
    language_probability: number | null;
    request_id: string | null;
    model: string;
    translated_for_parser: boolean;
};

function audioUploadMetadata(uri: string) {
    const cleanUri = uri.split(/[?#]/, 1)[0].toLowerCase();
    if (cleanUri.endsWith('.webm')) return { extension: 'webm', mimeType: 'audio/webm' };
    if (cleanUri.endsWith('.wav')) return { extension: 'wav', mimeType: 'audio/wav' };
    if (cleanUri.endsWith('.ogg')) return { extension: 'ogg', mimeType: 'audio/ogg' };
    if (cleanUri.endsWith('.mp3')) return { extension: 'mp3', mimeType: 'audio/mpeg' };
    return { extension: 'm4a', mimeType: 'audio/mp4' };
}

export async function transcribeInquiryAudio(
    uri: string,
    recording?: { durationMillis?: number; sizeBytes?: number },
): Promise<VoiceTranscription> {
    const { extension, mimeType } = audioUploadMetadata(uri);
    const body = new FormData();
    body.append('file', {
        uri,
        name: `voice-rfq-${Date.now()}.${extension}`,
        type: mimeType,
    } as any);
    logYaarEvent('voice_rfq_upload_started', {
        duration_ms: recording?.durationMillis,
        size_bytes: recording?.sizeBytes,
        format: extension,
    });
    const result = await mobileUpload<{ transcription: VoiceTranscription }>(
        '/inquiries/transcribe-audio?language_code=unknown',
        body,
    );
    logYaarEvent('voice_rfq_transcribed', {
        language: result.transcription.language_code,
        translated: result.transcription.translated_for_parser,
    });
    return result.transcription;
}

export async function createInquiry(rawMessage: string, locationName: string, gps: DeliveryGps, urgency?: string, idempotencyKey?: string, voiceInput?: VoiceTranscription | null) {
    const session = await getValidSession();
    if (!session?.user) throw new Error('Sign in before creating a request');
    if (!checkRateLimit(`create-inquiry-${session.user.id}`, 10000)) throw new Error('RATE_LIMIT_SILENT');
    const data = await mobileApi<{ inquiry: Inquiry }>('/inquiries', {
        method: 'POST',
        body: JSON.stringify({
            message: rawMessage,
            location: locationName,
            gps,
            urgency: urgency || 'normal',
            auto_route: false,
            idempotency_key: idempotencyKey,
            voice_input: voiceInput ? {
                transcript: voiceInput.transcript,
                language_code: voiceInput.language_code,
                language_probability: voiceInput.language_probability,
                request_id: voiceInput.request_id,
                model: voiceInput.model,
                translated_for_parser: voiceInput.translated_for_parser,
            } : undefined,
        }),
    });
    logYaarEvent('inquiry_created_api', { urgency: urgency || 'normal' });
    return data.inquiry;
}

export async function uploadInquiryAttachment(inquiryId: string, asset: { uri: string; fileName?: string | null; mimeType?: string | null }) {
    const body = new FormData();
    body.append('file', {
        uri: asset.uri,
        name: asset.fileName || `product-photo-${Date.now()}.jpg`,
        type: asset.mimeType || 'image/jpeg',
    } as any);
    const result = await mobileUpload<{ attachment: InquiryAttachment }>(`/inquiries/${inquiryId}/attachments`, body);
    return result.attachment;
}

export async function answerInquirySpec(id: string, field: string, value: string | number | string[]) {
    const data = await mobileApi<{ inquiry: Inquiry }>(`/inquiries/${id}/specs/answer`, { method: 'POST', body: JSON.stringify({ field, value }) });
    logYaarEvent('spec_answered', { field });
    return data.inquiry;
}

export async function updateInquirySpecs(id: string, specs: Record<string, string | number | boolean | null>) {
    const data = await mobileApi<{ inquiry: Inquiry }>(`/inquiries/${id}/specs`, { method: 'PATCH', body: JSON.stringify({ specs }) });
    return data.inquiry;
}

export async function approveInquiry(id: string) {
    const data = await mobileApi<{ inquiry: Inquiry }>(`/inquiries/${id}/approve`, { method: 'POST' });
    logYaarEvent('inquiry_approved');
    return data.inquiry;
}

export async function fetchInquiryById(id: string): Promise<Inquiry> {
    const data = await mobileApi<{ inquiry: Inquiry }>(`/inquiries/${id}`);
    return data.inquiry;
}

export async function fetchMyInquiries(): Promise<Inquiry[]> {
    const data = await mobileApi<{ buyer_work: Inquiry[] }>('/work');
    return data.buyer_work || [];
}

export async function fetchSupplierInquiries(): Promise<Inquiry[]> {
    const data = await mobileApi<{ supplier_work: Inquiry[] }>('/work');
    return data.supplier_work || [];
}

export async function fetchBuyerRequests(): Promise<Inquiry[]> {
    const data = await mobileApi<{ requests: Inquiry[] }>('/buyer/requests');
    return data.requests || [];
}

export async function fetchBuyerRequest(id: string): Promise<BuyerRequestDetail> {
    return mobileApi<BuyerRequestDetail>(`/buyer/requests/${id}`);
}

export async function fetchSupplierLeads(): Promise<Inquiry[]> {
    const data = await mobileApi<{ leads: Inquiry[] }>('/supplier/leads');
    return data.leads || [];
}

export async function fetchSupplierLead(routeId: string): Promise<SupplierLeadDetail> {
    return mobileApi<SupplierLeadDetail>(`/supplier/leads/${routeId}`);
}

export async function declineRoute(routeId: string) {
    return mobileApi<{ route_id: string; status: string }>(`/routes/${routeId}/decline`, { method: 'POST' });
}

export async function reorderInquiry(id: string, locationName: string, gps: DeliveryGps) {
    const idempotencyKey = `app-${id}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const data = await mobileApi<{ inquiry: Inquiry }>(`/inquiries/${id}/reorder`, {
        method: 'POST',
        body: JSON.stringify({ idempotency_key: idempotencyKey, location: locationName, gps }),
    });
    logYaarEvent('reorder_created');
    return data.inquiry;
}

export async function fetchWeeklySourcingDigest(): Promise<WeeklySourcingDigest | null> {
    const data = await mobileApi<{ digest: WeeklySourcingDigest | null }>('/buyer/weekly-digest');
    return data.digest;
}
