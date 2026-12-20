import { mobileApi } from './api/mobile-client';

type EventPayload = Record<string, string | number | boolean | null | undefined>;

export function logYaarEvent(name: string, payload: EventPayload = {}) {
    if (__DEV__) {
        console.info(`[yaar:event] ${name}`, payload);
    }
    const properties = Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
    void mobileApi('/events', {
        method: 'POST',
        body: JSON.stringify({ name, properties }),
    }).catch(() => undefined);
}
