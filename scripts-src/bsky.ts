/**
 * CLI entrypoint for Claude Code skill.
 */

import 'dotenv/config';
import { Env } from '../src/config/Env';
import { BlueskyClient } from '../src/bluesky/BlueskyClient';

type Action = 'post' | 'reply' | 'delete' | 'feed' | 'thread';

interface ParsedFlags {
  dryRun: boolean;
  confirm: boolean;
  positionals: string[];
}

function parseFlags(rawArgs: string[]): ParsedFlags {
  const positionals: string[] = [];
  let dryRun = false;
  let confirm = false;

  for (const arg of rawArgs) {
    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }

    if (arg === '--confirm') {
      confirm = true;
      continue;
    }

    positionals.push(arg);
  }

  return { dryRun, confirm, positionals };
}

function mustJoinText(parts: string[]): string {
  const text = parts.join(' ').trim();
  if (text.length === 0) {
    throw new Error('Text cannot be empty.');
  }

  return text;
}

function toInt(value: string, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, parsed));
}

function printPreview(action: Action, payload: Record<string, unknown>): void {
  console.log(JSON.stringify({ preview: true, action, payload }, null, 2));
}

async function main(): Promise<void> {
  const [actionRaw, ...rawArgs] = process.argv.slice(2);
  const action = actionRaw as Action;

  if (!action) {
    throw new Error('Missing action. Expected: post|reply|delete|feed|thread');
  }

  const { dryRun, confirm, positionals } = parseFlags(rawArgs);

  const env = Env.load();
  const client = new BlueskyClient({ serviceUrl: env.serviceUrl });

  if (action === 'post') {
    const text = mustJoinText(positionals);
    printPreview(action, { text });
    if (dryRun) {
      console.log(JSON.stringify({ ok: true, dryRun: true }, null, 2));
      return;
    }

    await client.loginWithAppPassword(env.handle, env.appPassword, env.authFactorToken);
    const result = await client.postText(text);
    console.log(JSON.stringify({ ok: true, ...result }, null, 2));
    return;
  }

  if (action === 'reply') {
    const [uri, cid, ...textParts] = positionals;
    if (!uri || !cid) {
      throw new Error('Usage: reply "<uri>" "<cid>" "<text>" [--dry-run]');
    }

    const text = mustJoinText(textParts);
    printPreview(action, { uri, cid, text });
    if (dryRun) {
      console.log(JSON.stringify({ ok: true, dryRun: true }, null, 2));
      return;
    }

    await client.loginWithAppPassword(env.handle, env.appPassword, env.authFactorToken);
    const result = await client.replyText({ uri, cid }, text);
    console.log(JSON.stringify({ ok: true, ...result }, null, 2));
    return;
  }

  if (action === 'delete') {
    const [uri] = positionals;
    if (!uri) {
      throw new Error('Usage: delete "<uri>" --confirm [--dry-run]');
    }

    printPreview(action, { uri, destructive: true });
    if (!confirm) {
      throw new Error('Delete is destructive. Re-run with --confirm to execute.');
    }

    if (dryRun) {
      console.log(JSON.stringify({ ok: true, dryRun: true }, null, 2));
      return;
    }

    await client.loginWithAppPassword(env.handle, env.appPassword, env.authFactorToken);
    await client.deleteRecord(uri);
    console.log(JSON.stringify({ ok: true }, null, 2));
    return;
  }

  if (action === 'feed') {
    const [actor, limitRaw] = positionals;
    if (!actor) {
      throw new Error('Usage: feed "<actorHandleOrDid>" [limit]');
    }

    const limit = limitRaw ? toInt(limitRaw, 10, 1, 100) : 10;
    await client.loginWithAppPassword(env.handle, env.appPassword, env.authFactorToken);
    const res = await client.getAuthorFeed(actor, limit);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (action === 'thread') {
    const [uri] = positionals;
    if (!uri) {
      throw new Error('Usage: thread "<uri>"');
    }

    await client.loginWithAppPassword(env.handle, env.appPassword, env.authFactorToken);
    const res = await client.getPostThread(uri);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  throw new Error(`Unknown action: ${action}`);
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(JSON.stringify({ ok: false, error: message }, null, 2));
  process.exit(1);
});
