import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { answerInquirySpec, approveInquiry, createInquiry, fetchBuyerRequest, fetchBuyerRequests, fetchInquiryById, fetchMyInquiries, fetchSupplierInquiries, fetchSupplierLead, fetchSupplierLeads, fetchWeeklySourcingDigest, reorderInquiry, updateInquirySpecs, type VoiceTranscription } from '../lib/api';
import { captureCurrentDeliveryLocation, type DeliveryGps } from '../lib/current-delivery-location';
import type { BuyerRequestDetail, Inquiry } from '../types';

function updateBuyerDetail(queryClient: ReturnType<typeof useQueryClient>, id: string | undefined, inquiry: Inquiry) {
    queryClient.setQueryData(['inquiry', id], inquiry);
    queryClient.setQueryData<BuyerRequestDetail>(['buyer-request', id], current => current ? { ...current, request: inquiry } : current);
}

export function useCreateInquiry() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ message, location, gps, urgency, idempotencyKey, voiceInput }: { message: string; location: string; gps: DeliveryGps; urgency?: string; idempotencyKey?: string; voiceInput?: VoiceTranscription | null }) => createInquiry(message, location, gps, urgency, idempotencyKey, voiceInput),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-requests'] });
        },
    });
}

export function useInquiry(id?: string) {
    return useQuery({ queryKey: ['inquiry', id], queryFn: () => fetchInquiryById(id!), enabled: !!id });
}

export function useMyInquiries(enabled = true) {
    return useQuery({ queryKey: ['my-inquiries'], queryFn: fetchMyInquiries, enabled });
}

export function useSupplierInquiries(enabled = true) {
    return useQuery({ queryKey: ['supplier-inquiries'], queryFn: fetchSupplierInquiries, enabled });
}

export function useBuyerRequests(enabled = true) {
    return useQuery({ queryKey: ['buyer-requests'], queryFn: fetchBuyerRequests, enabled });
}

export function useBuyerRequest(id?: string) {
    return useQuery({ queryKey: ['buyer-request', id], queryFn: () => fetchBuyerRequest(id!), enabled: !!id });
}

export function useSupplierLeads(enabled = true) {
    return useQuery({ queryKey: ['supplier-leads'], queryFn: fetchSupplierLeads, enabled });
}

export function useSupplierLead(routeId?: string) {
    return useQuery({ queryKey: ['supplier-lead', routeId], queryFn: () => fetchSupplierLead(routeId!), enabled: !!routeId });
}

export function useAnswerInquirySpec(id?: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ field, value }: { field: string; value: string | number | string[] }) => answerInquirySpec(id!, field, value),
        onSuccess: inquiry => {
            updateBuyerDetail(queryClient, id, inquiry);
            queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-requests'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-request', id] });
        },
    });
}

export function useUpdateInquirySpecs(id?: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (specs: Record<string, string | number | boolean | null>) => updateInquirySpecs(id!, specs),
        onSuccess: inquiry => {
            updateBuyerDetail(queryClient, id, inquiry);
            queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-requests'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-request', id] });
        },
    });
}

export function useApproveInquiry(id?: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: () => approveInquiry(id!),
        onSuccess: inquiry => {
            updateBuyerDetail(queryClient, id, inquiry);
            queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['supplier-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-requests'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-request', id] });
            queryClient.invalidateQueries({ queryKey: ['supplier-leads'] });
        },
    });
}

export function useReorderInquiry() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const currentLocation = await captureCurrentDeliveryLocation();
            return reorderInquiry(id, currentLocation.label, currentLocation.gps);
        },
        onSuccess: inquiry => {
            queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-requests'] });
            queryClient.setQueryData(['buyer-request', inquiry.id], { request: inquiry, quotes: [] });
        },
    });
}

export function useWeeklySourcingDigest(enabled = true) {
    return useQuery({
        queryKey: ['weekly-sourcing-digest'],
        queryFn: fetchWeeklySourcingDigest,
        enabled,
        staleTime: 15 * 60 * 1000,
    });
}
