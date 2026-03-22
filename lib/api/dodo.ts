import { supabase } from '../supabase';

// Helper if you don't have getApiUrl
const API_BASE_URL = process.env.EXPO_PUBLIC_MODERATION_API_URL || 'http://localhost:8000';

export async function createDodoCheckoutSession(productId: string, customerEmail: string, customerName: string, returnUrl: string) {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.access_token) {
        throw new Error("User not authenticated");
    }

    const response = await fetch(`${API_BASE_URL}/api/dodo/create-subscription`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
            productId,
            customerEmail,
            customerName,
            returnUrl
        })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to create checkout session");
    }

    return await response.json();
}
