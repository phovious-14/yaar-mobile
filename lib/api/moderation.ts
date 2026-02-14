import { checkRateLimit } from '../utils/rate-limiter';

const API_URL = process.env.EXPO_PUBLIC_MODERATION_API_URL;

export interface ModerationResult {
    is_safe: boolean;
    reason: string;
    category: string;
}

export async function analyzeMission(title: string, description: string, token: string): Promise<ModerationResult> {
    // Client-side Rate Limit (e.g., 1 request every 3 seconds)
    if (!checkRateLimit('analyze-mission', 3000, true)) {
        throw new Error('RATE_LIMIT_SILENT'); // Silent fail or custom message
    }

    try {
        const response = await fetch(`${API_URL}/analyze-mission`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ title, description }),
        });

        if (response.status === 429) {
            throw new Error("Too many requests. Please wait.");
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Server error: ${response.status} - ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Moderation API Error:', error);
        throw error;
    }
}
