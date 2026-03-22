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

export function isInDateRange(date: string | null | undefined, range: string): boolean {
    if (!range || range === 'all') return true;
    if (!date) return false;
    const d = new Date(date);
    const now = new Date();
    if (range === 'today') return d.toDateString() === now.toDateString();
    if (range === 'week') {
        const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return d >= lastWeek;
    }
    if (range === 'month') {
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        return d >= lastMonth;
    }
    return true;
}

export function formatTimeAgo(dateInput: Date | string | undefined | null): string {
    if (!dateInput) return 'JUST NOW';
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHrs / 24);

    if (diffMins < 1) return 'JUST NOW';
    if (diffMins < 60) return `${diffMins}M AGO`;
    if (diffHrs < 24) return `${diffHrs}H AGO`;
    if (diffDays < 7) return `${diffDays}D AGO`;
    
    return date.toLocaleDateString([], { day: 'numeric', month: 'short' }).toUpperCase();
}
