import { checkRateLimit } from '../utils/rate-limiter';

const API_URL = process.env.EXPO_PUBLIC_MODERATION_API_URL;

export interface ModerationResult {
    is_safe: boolean;
    reason: string;
    category: string;
    dynamic_category: string;
    skills_required: string[];
    urgency_level: string;
    hard_constraints: string[];
    vector_embedding?: number[];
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

export interface BountyEstimateResult {
    suggested_bounty: number;
    reasoning: string;
}

export async function estimateBounty(title: string, description: string, token: string): Promise<BountyEstimateResult> {
    if (!checkRateLimit('estimate-bounty', 3000, true)) {
        throw new Error('RATE_LIMIT_SILENT');
    }

    try {
        const response = await fetch(`${API_URL}/estimate-bounty`, {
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
        console.error('Estimate Bounty API Error:', error);
        throw error;
    }
}

export interface TranscribeResponse {
    title: string;
    description: string;
}

export async function transcribeAudio(audioUri: string, token: string): Promise<TranscribeResponse> {
    if (!checkRateLimit('transcribe-audio', 5000, true)) {
        throw new Error('RATE_LIMIT_SILENT');
    }

    try {
        const formData = new FormData();
        const filename = audioUri.split('/').pop() || 'recording.m4a';
        
        // Expo AV / React Native append signature
        formData.append('file', {
            uri: audioUri,
            name: filename,
            type: 'audio/m4a',
        } as any);

        const response = await fetch(`${API_URL}/transcribe`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
            body: formData,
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
        console.error('Transcribe Audio API Error:', error);
        throw error;
    }
}export interface SemanticSearchResult {
    id: string;
    title: string;
    description: string;
    similarity: number;
}

export async function semanticSearch(query: string, token: string): Promise<SemanticSearchResult[]> {
    if (!checkRateLimit('semantic-search', 2000, true)) {
        throw new Error('RATE_LIMIT_SILENT');
    }

    try {
        const response = await fetch(`${API_URL}/semantic-search`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ query }),
        });

        if (!response.ok) throw new Error(`Search failed: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Semantic Search Error:', error);
        return [];
    }
}

export async function notifyApplicationCreated(applicationId: string, token: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/notify-application`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ application_id: applicationId }),
        });

        if (!response.ok) {
            console.error('Notify application failed:', response.status);
        }
    } catch (error) {
        console.error('Notify application error:', error);
    }
}

export async function notifyDropCreated(dropId: string, token: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/notify-drop`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ drop_id: dropId }),
        });

        if (!response.ok) {
            console.error('Notify drop failed:', response.status);
        }
    } catch (error) {
        // Non-critical — don't block the user if notification dispatch fails
        console.error('Notify drop error:', error);
    }
}

export async function recomputeBehavioralEmbedding(token: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/recompute-embedding`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            console.error('Recompute embedding failed:', response.status);
        }
    } catch (error) {
        console.error('Recompute embedding error:', error);
    }
}
