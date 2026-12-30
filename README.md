# Bravers Website

Official public website and Discord dashboard for Bravers. This repository contains the React frontend, a Node.js API gateway used by the dashboard, and Supabase Edge Functions used for Discord OAuth, server counts, and report delivery.

## Features

- Public Bravers Bot pages, documentation, news, support, and policy pages
- Discord OAuth login with a one-time `state` value checked on callback
- Dashboard API gateway that verifies Discord sessions and guild permissions before forwarding requests to the bot
- Server-side bot authentication using `BOT_API_SECRET`
- Server-side checks for sensitive dashboard changes, including antinuke, role hierarchy, and dangerous role permissions
- Optional Discord webhook delivery for login and dashboard audit logs

## Stack

- React, TypeScript, Vite, and Tailwind CSS
- Node.js HTTP server for the website API and production static files
- Supabase Edge Functions for OAuth code exchange, reports, and server counts
- Discord OAuth2 and the Bravers bot API

## Architecture and trust boundaries

```mermaid
flowchart LR
  Browser[Browser]
  Discord[Discord OAuth and API]
  Site[React site]
  Gateway[Node API gateway]
  Supabase[Supabase Edge Functions]
  Bot[Bravers bot API]
  Hooks[Private Discord audit webhooks]

  Browser -->|OAuth authorization code| Discord
  Discord -->|code and state| Site
  Site -->|code exchange| Supabase
  Supabase -->|client secret stays server-side| Discord
  Browser -->|session token, X-Discord-Token| Gateway
  Gateway -->|validate token and fetch guilds| Discord
  Gateway -->|BOT_API_SECRET + verified user context| Bot
  Gateway -->|verified audit events| Hooks
  Supabase -->|report/count operations| Hooks
```

The security boundary is split across three independently configured services:

| Boundary | Owns | Must not receive |
| --- | --- | --- |
| Browser bundle | Public UI, public Discord application ID, Supabase publishable key | `BOT_API_SECRET`, Discord client secret, service-role keys, webhook URLs |
| Node gateway | Discord token validation, guild authorization, bot proxy credentials, optional audit delivery | Supabase service-role key unless a separately reviewed server feature requires it |
| Supabase Edge Functions | Discord OAuth code exchange and configured report/count functions | Bot gateway secret unless a function specifically requires and validates it |
| Bot API | Final request validation, authorization, plan limits, persistent bot behavior | Trust in browser-only permission state |

The gateway is defense in depth, not a replacement for bot-side checks. The bot API must reject missing or incorrect shared secrets and independently validate user identity, target guild, allowed operation, payload shape, role hierarchy, and plan limits. Do not make the bot API reachable from the public browser network unless its own authentication and network policy are designed for that exposure.

## Dashboard request lifecycle

1. `AuthContext.login()` creates a cryptographically random OAuth `state` and stores it in the current tab's session storage.
2. Discord redirects to `/auth/callback`. The callback requires an exact match with the saved state, then sends the authorization code and exact redirect URI to the `discord-auth` Edge Function.
3. The Edge Function exchanges the code using `DISCORD_CLIENT_SECRET`. That secret remains in the function environment. The resulting access token is kept in session storage by the frontend.
4. Dashboard calls go to same-origin `/api/bot/*` with `X-Discord-Token`. The Node gateway checks the token with Discord, verifies guild membership/permissions, and applies route-specific guards.
5. The gateway calls `${BOT_API_BASE}/api/*`, authenticating server-to-server with `BOT_API_SECRET` and forwarding verified user identity headers.
6. The bot API makes the final authorization and business-rule decision. A successful gateway check alone must never authorize an unsafe bot operation.

| Request class | Gateway checks | Bot API responsibility |
| --- | --- | --- |
| Guild reads | Valid Discord token, guild membership, required guild permissions | Validate secret and requested resource; return only authorized data |
| Antinuke mutation | Owner or qualifying rank above the bot; route and payload validation | Recheck identity/rank and enforce plan limits atomically |
| AutoRole mutation | Live role list, dangerous permissions, actor hierarchy | Re-fetch roles and enforce hierarchy/permission rules at write time |
| Custom-role mutation | Role existence and actor hierarchy for selected roles | Validate role IDs, plan limits, and persistence rules |
| Login audit | Access token validated against Discord before event is sent | N/A |

## Configuration ownership

The same variable name may need to be configured in more than one service. These environments do not automatically share values:

| Setting | Frontend build | Node process | Supabase function environment | Bot API process |
| --- | --- | --- | --- | --- |
| Discord application ID | `VITE_DISCORD_CLIENT_ID` | `DISCORD_CLIENT_ID` | `discord-auth` currently has its own configured ID | Optional bot identity configuration |
| Discord client secret | Never | Never | `DISCORD_CLIENT_SECRET` | Never |
| Bot shared secret | Never | `BOT_API_SECRET` | Never by default | Matching `BOT_API_SECRET` |
| Website origin allowlist | Not a secret | `ALLOWED_ORIGINS` | `ALLOWED_ORIGINS` for browser-called functions | Not applicable |
| Report webhook | Never | Never | `DISCORD_WEBHOOK_URL` | Never |
| Login/audit webhooks | Never | `LOGIN_LOG`, `DASHBOARD_COMMAND_LOG_WEBHOOK_1`, `DASHBOARD_COMMAND_LOG_WEBHOOK_2` | Never | Never |

For production, use the exact HTTPS origin (scheme and host, no trailing slash) in each relevant allowlist. Do not add broad wildcard origins. Development origins are included in the OAuth function's local development defaults; production secrets still need the real origin configured explicitly. The Node gateway defaults to localhost origins and therefore fails closed for a production browser until configured.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Access to a Bravers bot API deployment for live dashboard controls
- A Supabase project with this repository's Edge Functions deployed for Discord login and Supabase-backed features

## Local development

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and configure server-side values. Never commit `.env`.

3. Start the Node API server in one terminal:

   ```sh
   npm run dev:api
   ```

4. Start Vite in another terminal:

   ```sh
   npm run dev
   ```

Vite serves the frontend at `http://localhost:8080` and proxies `/api/*` to the Node API on port `3001`. For OAuth, configure the Discord application's redirect URI as `http://localhost:8080/auth/callback`. Supabase Edge Functions must allow the local website origin through their `ALLOWED_ORIGINS` setting.

Use two terminals because the frontend dev server and the API gateway are separate processes. Vite handles client-side routes and proxies API requests; the Node process owns secrets and performs server-side Discord/bot calls. If the API process is down, UI pages can still load, but authenticated dashboard API calls cannot succeed.

The dashboard can render placeholder data while `VITE_BOT_API_ENABLED` is unset or `false`. Set it to `true` before building to enable live dashboard requests. Sensitive actions still require the API gateway and bot API to enforce authorization server-side.

## Environment variables

Copy `.env.example` and set values in the server process environment. Values beginning with `VITE_` are included in the public frontend bundle and must never contain secrets.

| Variable | Used by | Required | Description |
| --- | --- | --- | --- |
| `BOT_API_BASE` | Node server | For live dashboard | Base URL for the Bravers bot API, without a trailing slash |
| `BOT_API_SECRET` | Node server and bot API | For live dashboard | High-entropy shared secret; keep it server-side on both services |
| `DISCORD_CLIENT_ID` | Node server | Recommended | Discord application ID used for bot identity and role checks |
| `ALLOWED_ORIGINS` | Node server and Supabase functions | Production | Comma-separated exact origins, such as `https://your-domain.example` |
| `DASHBOARD_COMMAND_LOG_WEBHOOK_1` | Node server | Optional | Private Discord webhook for dashboard action audit logs |
| `DASHBOARD_COMMAND_LOG_WEBHOOK_2` | Node server | Optional | Second private audit destination |
| `LOGIN_LOG` | Node server | Optional | Private Discord webhook for verified login logs |
| `PORT` | Node server | Optional | HTTP listen port; defaults to `3001` |
| `HOST` | Node server | Optional | Listen address; defaults to `127.0.0.1` |
| `VITE_BOT_API_ENABLED` | Frontend build | Optional | Set to `true` to enable live dashboard API calls |
| `VITE_DISCORD_CLIENT_ID` | Frontend build | Optional | Public Discord application ID for OAuth login |

`BOT_API_SECRET`, webhook URLs, and Discord's OAuth client secret are credentials. Generate a unique high-entropy bot secret and configure it in both the Node server and the bot API. Store Supabase Edge Function secrets in Supabase's function environment, never in this repository or a `VITE_` variable.

The Supabase client URL and publishable/anon key in `src/integrations/supabase/client.ts` are public frontend configuration, not server secrets. Supabase database access must be protected by Row Level Security and least-privilege policies. Never use a service-role key in the browser.

## Supabase setup

The current login exchange and some public features depend on Supabase Edge Functions. Configure these function secrets in the Supabase project before deploying:

- `DISCORD_CLIENT_SECRET` for `discord-auth`
- `ALLOWED_ORIGINS` for the exact website origins permitted to call the OAuth function
- `DISCORD_WEBHOOK_URL` for report delivery
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for the server-count update function, only if that feature is enabled

Set the Discord application's OAuth redirect URI to each deployed site's exact `/auth/callback` URL. Deploy the Edge Functions with the Supabase CLI from this repository using your project's normal Supabase workflow. Keep production and development origins explicit and separate.

## Production build and run

Build the static frontend with live dashboard calls enabled:

```sh
VITE_BOT_API_ENABLED=true VITE_DISCORD_CLIENT_ID=your-discord-app-id npm run build
```

In PowerShell, set the build variables first:

```powershell
$env:VITE_BOT_API_ENABLED = "true"
$env:VITE_DISCORD_CLIENT_ID = "your-discord-app-id"
npm run build
```

Set server variables in the Node process environment, then start the combined static site and API server:

```sh
npm start
```

The Node server serves `dist/` and handles `/api/bot/*` and `/api/login-log` on the same origin. Put it behind an HTTPS reverse proxy, set `HOST=127.0.0.1` when the proxy is on the same machine, and set `ALLOWED_ORIGINS` to the public HTTPS origin. The proxy should forward the original `Host` and `Origin` headers and should not expose the bot API directly to browsers.

Run the Node server on infrastructure you control. Configure TLS, process supervision, backups, network firewall rules, and rate limiting at that infrastructure layer.

For a reverse-proxy deployment, terminate TLS at the proxy, forward the original `Host` and `Origin` headers, and bind the Node process to loopback when proxy and app share a host. If they run in separate containers, bind to the container interface and restrict ingress to the proxy network. Keep the bot API on a private network when possible. Set an explicit request-size limit and rate limits at the edge as well as in application code; process-local limits do not coordinate across replicas.

Deployment readiness checklist:

- [ ] Build with the intended `VITE_BOT_API_ENABLED` and Discord application ID.
- [ ] Configure the matching Discord redirect URI for every site origin.
- [ ] Set production `ALLOWED_ORIGINS` independently in the Node and Supabase environments.
- [ ] Set a newly generated high-entropy `BOT_API_SECRET` on both Node and bot services.
- [ ] Keep OAuth client secret, webhook URLs, and service-role key out of build variables and source control.
- [ ] Restrict direct network access to the bot API and expose only the website gateway to browsers.
- [ ] Confirm the bot API performs its own permission and plan checks.
- [ ] Confirm HTTPS, security headers, log redaction, backup/restore, and alerting at the deployment boundary.

## Security model

1. Discord OAuth returns an authorization code to `/auth/callback`; the browser validates the one-time OAuth `state` before sending the code to the Supabase function.
2. The Discord client secret stays in the Supabase function environment, where the code is exchanged for a user access token.
3. The browser sends its Discord access token to the same-origin Node API gateway in `X-Discord-Token`.
4. The gateway validates the token with Discord, confirms guild membership and permissions, and applies role-rank and dangerous-permission checks to sensitive writes.
5. Only the gateway sends `BOT_API_SECRET` to the bot API. The bot API must independently validate the shared secret, request data, user identity, and plan limits.

Authorization in the browser is only for user experience. Treat the Node gateway and bot API as the security boundary, keep their secrets private, and enforce all permissions again in the bot API.

### Operational security notes

- The gateway uses a shared secret for service authentication. Rotate it on both services together; never put it in a URL, browser storage, frontend variable, or log line.
- Treat Discord access tokens as bearer credentials. Do not log them, include them in error messages, or persist them beyond the active browser session.
- Audit webhooks are credentials and destinations for user-related event data. Use private channels, restrict who can view them, and rotate their URLs after any exposure.
- CORS is a browser policy, not authentication. Non-browser clients can call public endpoints directly, so every sensitive route still needs token and authorization checks.
- Role and membership information can change between a read and a write. High-impact bot operations should re-fetch relevant Discord state or use an equivalent authoritative server-side check at mutation time.
- In-memory caches and rate limits are per process. For multiple replicas, use shared storage for coordination or enforce equivalent controls at a trusted edge.
- Redact OAuth codes, Discord tokens, webhook URLs, bot secrets, and personal data from production logs and error reporting.

## Project layout

```text
src/                  React pages, dashboard, and frontend API client
api/                  Shared request handlers and dashboard authorization logic
server/index.ts       Self-hosted Node HTTP server and static file server
supabase/functions/   Discord OAuth and other Supabase Edge Functions
public/               Static public assets
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite frontend |
| `npm run dev:api` | Start/restart the Node API server during development |
| `npm run build` | Build the frontend into `dist/` |
| `npm start` | Serve the built site and API |
| `npm run lint` | Run ESLint |

## Contributing

Open an issue or pull request with a clear description of the change. Do not commit environment files, access tokens, webhook URLs, OAuth client secrets, Supabase service-role keys, or production logs. Keep API authorization checks server-side and update the relevant documentation when an endpoint or environment variable changes.

## License and attribution

This project is licensed under the MIT License. You may use, modify, and redistribute the code, including for commercial purposes. Keep the Bravers Development copyright notice and the MIT license text with copies or substantial portions of the code. See [LICENSE](LICENSE) for the full terms.

## Links

- Support Discord: https://discord.gg/GcPyHcG6xE
- Contact: [braversdev@proton.me](mailto:braversdev@proton.me)

© 2026 Bravers Development Team
