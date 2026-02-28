# Bluesky Claude Skill

AI-managed Claude Code Skill for Bluesky using the official AT Protocol TypeScript SDK (`@atproto/api`).

This project provides a local Node.js CLI that Claude can call, with guardrails to reduce accidental writes and improve reliability.

## Goal

Enable full Bluesky account access through Claude/skills, so AI can read, post, reply, and manage content end to end.

## What This Is

- A Claude Skill descriptor: `SKILL.md`
- A local TypeScript CLI compiled to `scripts/bsky.js`
- A Bluesky client wrapper using `@atproto/api`
- Unit tests in `__tests__/`
- Safety controls for write/destructive actions

## Core Goals

- Full AI-managed invocation (`disable-model-invocation: false`)
- Keep secrets out of git (`.env` is ignored)
- Support app-password login now, OAuth-ready documentation for future
- Add practical operational safety:
  - payload preview for writes
  - dry-run mode
  - explicit confirmation for destructive deletes
  - HTTP 429 retry/backoff

## Repository Structure

```txt
.
├── SKILL.md
├── README.md
├── __tests__/
│   ├── env.test.ts
│   ├── parseAtUri.test.ts
│   └── retry.test.ts
├── scripts-src/
│   └── bsky.ts
├── scripts/
│   └── bsky.js               # built entrypoint
├── src/
│   ├── bluesky/
│   │   └── BlueskyClient.ts
│   ├── config/
│   │   └── Env.ts
│   └── lib/
│       └── retry.ts
├── reference/
│   └── oauth.md
├── package.json
├── tsconfig.json
└── jest.config.cjs
```

## Skill Metadata

`SKILL.md` is configured for AI-managed invocation:

- `disable-model-invocation: false`
- `allowed-tools: Bash(node *), Read`

This enables autonomous skill usage while preserving CLI-level safety guardrails.

## Requirements

- Node.js 20.x recommended for runtime compatibility
- npm
- Bluesky account
- Bluesky App Password

## Install

```bash
npm install
npm run build
```

## Environment

Create `.env` (already supported by CLI via `dotenv`):

```env
BLUESKY_HANDLE=@your-handle.bsky.social
BLUESKY_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx
BLUESKY_SERVICE_URL=https://bsky.social
BLUESKY_AUTH_FACTOR_TOKEN=
```

Notes:

- `BLUESKY_HANDLE` may be provided with or without `@`; code normalizes it.
- `BLUESKY_AUTH_FACTOR_TOKEN` is optional and only needed if your login flow requests a sign-in code.
- `.env` is git-ignored and should never be committed.

## CLI Actions

Run all commands via:

```bash
node scripts/bsky.js <action> [...args]
```

### Read Actions

```bash
node scripts/bsky.js feed <actorHandleOrDid> [limit]
node scripts/bsky.js thread <atUri>
```

### Write Actions

```bash
node scripts/bsky.js post "<text>" [--dry-run]
node scripts/bsky.js reply "<uri>" "<cid>" "<text>" [--dry-run]
node scripts/bsky.js delete "<uri>" --confirm [--dry-run]
```

## Safety & Guardrails

- Write commands print a JSON preview before execution.
- `--dry-run` returns success without changing remote state.
- `delete` requires `--confirm` or exits with an error.
- API calls use retry with exponential backoff for HTTP 429 scenarios.

## Example Smoke Tests

Read path:

```bash
node scripts/bsky.js feed your-handle.bsky.social 1
node scripts/bsky.js thread at://did:.../app.bsky.feed.post/...
```

Write path (safe validation):

```bash
node scripts/bsky.js post "hello" --dry-run
node scripts/bsky.js delete "at://did:.../app.bsky.feed.post/..." --confirm --dry-run
```

Real publish:

```bash
node scripts/bsky.js post "Hello from Claude Skill"
```

## Testing

Run unit tests:

```bash
npm test
```

Current test coverage focuses on critical helpers and guardrail behavior:

- Env loading/validation
- AT URI parsing
- Retry/backoff behavior

## Build & Packaging Notes

- TypeScript compiles into `scripts/`
- Build creates a stable entry wrapper at `scripts/bsky.js` which delegates to compiled CLI

```bash
npm run build
```

## Troubleshooting

### `Invalid identifier or password`

- Confirm you are using a Bluesky **App Password**, not your main account password.
- Confirm handle spelling and domain.

### `A sign in code has been sent to your email address`

- Supply `BLUESKY_AUTH_FACTOR_TOKEN` with the email code, or disable 2FA sign-in challenge for this workflow.

### Node runtime errors around fetch/undici

- Use Node 20.x for stable SDK behavior.

### 429 rate-limit responses

- The client automatically retries with exponential backoff.

## Security Guidance

- Never commit `.env`.
- Prefer app-passwords with least privilege and rotate periodically.
- For multi-user production scenarios, move to OAuth and server-side token/session storage.

## Cost & Operational Considerations

- Reads are cheaper/safer than writes for routine checks.
- Use `--dry-run` for operational confidence before write actions.
- Keep retries bounded to avoid runaway request loops.

## Future Improvements

- Add integration tests with mocked XRPC transport
- Add optional output formatting flags (`--json`, `--compact`)
- Add OAuth client flow for multi-user authorization
- Add richer error taxonomy for actionable CLI exit codes

## License

This project is published under the MIT License.

See `/Users/daniel/Documents/Development/bluesky-skill/LICENSE`.
