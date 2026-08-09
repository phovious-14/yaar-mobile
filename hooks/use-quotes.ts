import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { confirmQuote, fetchQuotesForInquiry, submitQuote, SubmitQuoteParams } from '../lib/api';

export function useSubmitQuote() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: SubmitQuoteParams) => submitQuote(params),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['quotes', variables.inquiryId] });
            queryClient.invalidateQueries({ queryKey: ['inquiry', variables.inquiryId] });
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
            queryClient.invalidateQueries({ queryKey: ['inquiry', data.inquiry_id] });
            queryClient.invalidateQueries({ queryKey: ['quotes', data.inquiry_id] });
            queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
            queryClient.invalidateQueries({ queryKey: ['buyer-requests'] });
        },
    });
}
