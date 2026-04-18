// Mirrors public.normalize_phone() in supabase/migrations/20260418000002_normalize_contact.sql.
// Keep both in sync so client-entered phones match DB-stored phones exactly.
export function normalizePhone(raw: string | null | undefined): string | null {
    if (!raw) return null;
    const digits = raw.replace(/\D/g, '');
    if (!digits.length) return null;

    if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
    if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
    if (digits.length === 10) return `+91${digits}`;
    return `+${digits}`;
}

// Indian mobile numbers begin with 6, 7, 8, or 9 and are exactly 10 digits.
export function isValidIndianMobile(normalized: string | null): boolean {
    if (!normalized) return false;
    return /^\+91[6-9]\d{9}$/.test(normalized);
}
