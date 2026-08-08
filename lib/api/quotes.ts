import { Quote } from '../../types';
import { mobileApi } from './mobile-client';

export interface SubmitQuoteParams {
    inquiryId: string;
    price: number;
    unit: string;
    availability: string;
    deliveryTime: string;
    minimumOrderQty: number;
    notes?: string;
}

export async function submitQuote(params: SubmitQuoteParams) {
    const data = await mobileApi<{ quote: Quote }>(`/inquiries/${params.inquiryId}/quote`, {
        method: 'POST',
        body: JSON.stringify({ price: params.price, unit: params.unit, availability: params.availability, delivery_time: params.deliveryTime, minimum_order_qty: params.minimumOrderQty, notes: params.notes || '' }),
    });
    return data.quote;
}

export async function fetchQuotesForInquiry(inquiryId: string): Promise<Quote[]> {
    const data = await mobileApi<{ quotes: Quote[] }>(`/inquiries/${inquiryId}`);
    return data.quotes || [];
}

export async function confirmQuote(quoteId: string) {
    const data = await mobileApi<{ quote: Quote }>(`/quotes/${quoteId}/confirm`, { method: 'POST' });
    return data.quote;
}
