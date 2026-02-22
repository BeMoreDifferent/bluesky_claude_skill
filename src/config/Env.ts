/**
 * Environment variable access with validation.
 */

export type BlueskyAuthMode = 'appPassword';

export interface BlueskyEnv {
  authMode: BlueskyAuthMode;
  handle: string;
  appPassword: string;
  serviceUrl: string;
  authFactorToken?: string;
}

export class Env {
  public static load(): BlueskyEnv {
    const rawHandle = Env.mustGet('BLUESKY_HANDLE');
    const appPassword = Env.mustGet('BLUESKY_APP_PASSWORD');
    const serviceUrl = process.env.BLUESKY_SERVICE_URL ?? 'https://bsky.social';
    const authFactorToken = process.env.BLUESKY_AUTH_FACTOR_TOKEN?.trim() || undefined;
    const handle = rawHandle.replace(/^@/, '');

    return {
      authMode: 'appPassword',
      handle,
      appPassword,
      serviceUrl,
      authFactorToken
    };
  }

  private static mustGet(name: string): string {
    const value = process.env[name];
    if (!value || value.trim().length === 0) {
      throw new Error(`Missing required environment variable: ${name}`);
    }

    return value.trim();
  }
}
