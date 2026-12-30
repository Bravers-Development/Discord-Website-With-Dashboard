# Dashboard API Gateway

The dashboard calls the same-origin Node server at `/api/bot/...`. The browser sends its Discord access token in `X-Discord-Token`; the gateway validates the token against Discord, checks guild access and permissions, and forwards authorized operations to the bot API with the server-only `BOT_API_SECRET`.

The Node server is implemented in `server/index.ts`. It serves the Vite build from `dist/` and provides `/api/login-log`. In development, Vite proxies `/api/*` to `http://localhost:3001`.

## Required server configuration

```text
BOT_API_BASE=https://your-bot-api.example
BOT_API_SECRET=<high-entropy shared secret configured on the bot API>
DISCORD_CLIENT_ID=<Discord application ID>
ALLOWED_ORIGINS=https://your-domain.example
```

`BOT_API_SECRET` must be configured on both the Node server and the bot API, must not be a frontend variable, and must not be committed. `ALLOWED_ORIGINS` is a comma-separated list of exact origins with scheme and hostname and no trailing slash. The default allowlist is local development only.

Set `VITE_BOT_API_ENABLED=true` at frontend build time to enable live dashboard calls. That flag is public configuration; it is not an authorization control. API and bot services must enforce identity, permissions, role hierarchy, and plan limits on every request.

Optional server-side audit webhooks:

- `LOGIN_LOG`
- `DASHBOARD_COMMAND_LOG_WEBHOOK_1`
- `DASHBOARD_COMMAND_LOG_WEBHOOK_2`

These URLs are credentials. Store them in the Node process environment and rotate any URL that was ever committed or published.

## Request checks

- Discord token validated against Discord API
- Guild membership, Administrator/Manage Server access checked server-side
- Antinuke writes require owner or a member ranked above Bravers
- AutoRole rejects dangerous-permission roles and enforces role hierarchy
- Custom-role writes check selected roles against current guild roles
- CORS allowlist is exact-origin and fails closed for browser origins not listed
- Shared secret is only sent from the Node server to the bot API

See `src/dashboard/api.ts` for client request shapes. The bot API must independently validate the shared secret and repeat all permissions and plan checks.
