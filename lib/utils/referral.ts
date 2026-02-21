/**
 * Generates a unique referral code.
 * Format: YAAR-XXXXXX (e.g., YAAR-X6Y8Z2)
 */
export function generateReferralCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = 'YAAR-';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}
