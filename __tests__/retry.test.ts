import { withRateLimitBackoff } from '../src/lib/retry';

describe('withRateLimitBackoff', () => {
  test('retries 429 and succeeds', async () => {
    let attempts = 0;

    const result = await withRateLimitBackoff(
      async () => {
        attempts += 1;
        if (attempts < 3) {
          throw { status: 429 };
        }
        return 'ok';
      },
      { retries: 4, baseDelayMs: 1 }
    );

    expect(result).toBe('ok');
    expect(attempts).toBe(3);
  });

  test('throws immediately for non-429 errors', async () => {
    await expect(
      withRateLimitBackoff(
        async () => {
          throw new Error('boom');
        },
        { retries: 4, baseDelayMs: 1 }
      )
    ).rejects.toThrow('boom');
  });
});
