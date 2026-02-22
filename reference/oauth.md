# OAuth Notes (Optional)

Use OAuth when moving from single-user automation to multi-user authorization.

Recommended package:
- `@atproto/oauth-client-node`

Direction:
1. Keep current app-password flow for local single-user usage.
2. Add an OAuth callback server + token/session store for multi-user usage.
3. Swap auth bootstrap from `agent.login(...)` to OAuth token acquisition.
