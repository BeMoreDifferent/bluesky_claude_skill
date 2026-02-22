/**
 * Retry helper for rate-limited requests (HTTP 429).
 */

export interface RetryOptions {
  retries: number;
  baseDelayMs: number;
}

const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  retries: 4,
  baseDelayMs: 500
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRateLimitError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const candidate = error as {
    status?: number;
    error?: string;
    message?: string;
    response?: { status?: number };
  };

  if (candidate.status === 429 || candidate.response?.status === 429) {
    return true;
  }

  if (typeof candidate.error === 'string' && candidate.error.includes('RateLimitExceeded')) {
    return true;
  }

  return typeof candidate.message === 'string' && candidate.message.includes('429');
}

export async function withRateLimitBackoff<T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const config: RetryOptions = {
    retries: options.retries ?? DEFAULT_RETRY_OPTIONS.retries,
    baseDelayMs: options.baseDelayMs ?? DEFAULT_RETRY_OPTIONS.baseDelayMs
  };

  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (error) {
      if (!isRateLimitError(error) || attempt >= config.retries) {
        throw error;
      }

      const delayMs = config.baseDelayMs * Math.pow(2, attempt);
      await sleep(delayMs);
      attempt += 1;
    }
  }
}
