import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { confirmQuote, fetchQuotesForInquiry, submitQuote, SubmitQuoteParams } from '../lib/api';
import type { BuyerRequestDetail, SupplierLeadDetail } from '../types';

export function useSubmitQuote() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: SubmitQuoteParams) => submitQuote(params),
        onSuccess: (quote, variables) => {
            if (variables.routeId) {
                queryClient.setQueryData<SupplierLeadDetail>(['supplier-lead', variables.routeId], current => current ? {
                    ...current,
                    quote,
                    lead: { ...current.lead, route_status: 'replied', workflow_state: 'quote_submitted' },
                } : current);
            }
            queryClient.invalidateQueries({ queryKey: ['quotes', variables.inquiryId] });
            queryClient.invalidateQueries({ queryKey: ['inquiry', variables.inquiryId] });
            queryClient.invalidateQueries({ queryKey: ['supplier-lead', variables.routeId] });
            queryClient.invalidateQueries({ queryKey: ['supplier-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['supplier-leads'] });
        },
    });
}

export function useQuotesForInquiry(inquiryId?: string) {
    return useQuery({
        queryKey: ['quotes', inquiryId],
        queryFn: () => fetchQuotesForInquiry(inquiryId!),
        enabled: !!inquiryId,
    });
}

export function useConfirmQuote() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (quoteId: string) => confirmQuote(quoteId),
        onSuccess: (data) => {
            queryClient.setQueryData<BuyerRequestDetail>(['buyer-request', data.inquiry_id], current => current ? {
                ...current,
                request: {
                    ...current.request,
                    status: 'supplier_selected',
                    workflow_state: 'confirmed',
                    metadata_json: { ...current.request.metadata_json, confirmed_quote_id: data.id },
                },
                quotes: current.quotes.map(quote => quote.id === data.id ? data : quote),
            } : current);
            queryClient.invalidateQueries({ queryKey: ['inquiry', data.inquiry_id] });
            queryClient.invalidateQueries({ queryKey: ['buyer-request', data.inquiry_id] });
            queryClient.invalidateQueries({ queryKey: ['quotes', data.inquiry_id] });
            queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-requests'] });
        },
    });
}
