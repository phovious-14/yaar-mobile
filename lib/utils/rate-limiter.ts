import { toast } from '../../components/providers/ToastProvider';

const lastActionTimestamps: Map<string, number> = new Map();

/**
 * Checks if an action is allowed based on a cooldown period.
 * @param key Unique key for the action (for example, 'create-inquiry-USER_ID')
 * @param cooldownMs Cooldown period in milliseconds
 * @param silent If true, won't show a toast message
 * @returns true if allowed, false if not allowed (shows toast)
 */
export function checkRateLimit(key: string, cooldownMs: number, silent = false): boolean {
    const now = Date.now();
    const lastTimestamp = lastActionTimestamps.get(key);

    if (lastTimestamp && now - lastTimestamp < cooldownMs) {
        const remainingSeconds = Math.ceil((cooldownMs - (now - lastTimestamp)) / 1000);
        if (!silent) {
            toast.error(`Please wait ${remainingSeconds}s before trying again.`);
        }
        return false;
    }

    lastActionTimestamps.set(key, now);
    return true;
}
