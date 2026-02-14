/**
 * Formats a date or ISO string into a user-friendly format for Drops.
 * Example: "Today, 09:00 PM" or "15 Feb, 10:30 AM"
 */
export function formatScheduled(dateInput: Date | string | undefined | null): string {
    if (!dateInput) return 'Asap';

    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    const now = new Date();

    const isToday = date.toDateString() === now.toDateString();
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (isToday) {
        return `Today, ${timeStr}`;
    }

    return `${date.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${timeStr}`;
}
