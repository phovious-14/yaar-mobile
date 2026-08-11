const DEFAULT_TIMEOUT_MS = 20_000;

type RequestOptions = {
    retries?: number;
    timeoutMs?: number;
};

function wait(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export async function fetchYaar(
    url: string,
    init: RequestInit = {},
    options: RequestOptions = {},
): Promise<Response> {
    const retries = Math.max(options.retries || 0, 0);
    const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;

    for (let attempt = 0; attempt <= retries; attempt += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, { ...init, signal: controller.signal });
        } catch (error: any) {
            const timedOut = error?.name === 'AbortError';
            if (attempt < retries) {
                await wait(500 * (attempt + 1));
                continue;
            }
            throw new Error(
                timedOut
                    ? 'Yaar is taking too long to respond. Check your connection and try again.'
                    : 'Could not reach Yaar. Check your internet connection and try again.',
            );
        } finally {
            clearTimeout(timer);
        }
    }

    throw new Error('Could not reach Yaar. Check your internet connection and try again.');
}
