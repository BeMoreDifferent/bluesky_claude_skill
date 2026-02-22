import { Env } from '../src/config/Env';

const ORIGINAL_ENV = process.env;

describe('Env.load', () => {
  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  test('loads required variables', () => {
    process.env.BLUESKY_HANDLE = '@tester.bsky.social';
    process.env.BLUESKY_APP_PASSWORD = 'xxxx-xxxx-xxxx-xxxx';
    process.env.BLUESKY_SERVICE_URL = 'https://bsky.social';

    expect(Env.load()).toEqual({
      authMode: 'appPassword',
      handle: 'tester.bsky.social',
      appPassword: 'xxxx-xxxx-xxxx-xxxx',
      serviceUrl: 'https://bsky.social'
    });
  });

  test('throws when handle is missing', () => {
    delete process.env.BLUESKY_HANDLE;
    process.env.BLUESKY_APP_PASSWORD = 'xxxx-xxxx-xxxx-xxxx';

    expect(() => Env.load()).toThrow('Missing required environment variable: BLUESKY_HANDLE');
  });
});
