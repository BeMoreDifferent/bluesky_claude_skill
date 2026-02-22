/**
 * Bluesky API wrapper using @atproto/api.
 */

import { BskyAgent } from '@atproto/api';
import { withRateLimitBackoff } from '../lib/retry';

export interface ReplyRef {
  uri: string;
  cid: string;
}

export interface BlueskyClientOptions {
  serviceUrl: string;
}

export interface AtUriParts {
  repo: string;
  collection: string;
  rkey: string;
}

export class BlueskyClient {
  private readonly agent: BskyAgent;

  public constructor(options: BlueskyClientOptions) {
    this.agent = new BskyAgent({ service: options.serviceUrl });
  }

  public async loginWithAppPassword(
    identifier: string,
    appPassword: string,
    authFactorToken?: string
  ): Promise<void> {
    await withRateLimitBackoff(() =>
      this.agent.login({ identifier, password: appPassword, authFactorToken })
    );
  }

  public async postText(text: string): Promise<{ uri: string; cid: string }> {
    const res = await withRateLimitBackoff(() =>
      this.agent.post({
        text,
        createdAt: new Date().toISOString()
      })
    );

    return { uri: res.uri, cid: res.cid };
  }

  public async replyText(parent: ReplyRef, text: string): Promise<{ uri: string; cid: string }> {
    const res = await withRateLimitBackoff(() =>
      this.agent.post({
        text,
        reply: {
          root: parent,
          parent
        },
        createdAt: new Date().toISOString()
      })
    );

    return { uri: res.uri, cid: res.cid };
  }

  public async deleteRecord(uri: string): Promise<void> {
    const parsed = parseAtUri(uri);
    await withRateLimitBackoff(() =>
      this.agent.com.atproto.repo.deleteRecord({
        repo: parsed.repo,
        collection: parsed.collection,
        rkey: parsed.rkey
      })
    );
  }

  public async getAuthorFeed(actor: string, limit: number): Promise<unknown> {
    return withRateLimitBackoff(() => this.agent.app.bsky.feed.getAuthorFeed({ actor, limit }));
  }

  public async getPostThread(uri: string): Promise<unknown> {
    return withRateLimitBackoff(() => this.agent.app.bsky.feed.getPostThread({ uri }));
  }
}

export function parseAtUri(uri: string): AtUriParts {
  if (!uri.startsWith('at://')) {
    throw new Error(`Expected at:// URI, got: ${uri}`);
  }

  const parts = uri.replace('at://', '').split('/');
  if (parts.length < 3) {
    throw new Error(`Invalid at:// URI: ${uri}`);
  }

  const [repo, collection, rkey] = parts;
  if (!repo || !collection || !rkey) {
    throw new Error(`Invalid at:// URI: ${uri}`);
  }

  return { repo, collection, rkey };
}
