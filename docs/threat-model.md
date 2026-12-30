# Dashboard IPC threat model

## Trust boundaries

```text
Discord user/browser
  -> dashboard backend (Discord token validation and guild authorization)
  -> Redis TLS + ACL boundary (signed, expiring, idempotent envelopes)
  -> gateway service (allowlist + capability verification)
  -> existing bot HTTP API (final authorization and business rules)
```

## Assets

- Discord user access tokens and OAuth client secret
- Redis ACL passwords and TLS private keys
- HMAC signing key and capability material
- Bot HTTP API token
- Guild configuration and audit events

## Principal threats and controls

| Threat | Control | Remaining limitation |
| --- | --- | --- |
| Browser attempts to bypass UI permissions | Backend validates Discord token and guild permissions per request | Bot must repeat authorization for mutations |
| Redis message forgery or mutation | HMAC-SHA256 envelope signature and strict Zod schema | HMAC key rotation and bot-side validation are not implemented |
| Replay or duplicate delivery | Expiry, nonce, idempotency ID, Redis `SET NX PX`, consumer acknowledgement after response publication | Gateway implementation and durable dedupe are pending |
| Unauthorized Redis access | Redis TLS, separate ACL identities and key prefixes | ACL rules need live integration verification |
| Gateway compromise | Gateway-only bot token, dedicated service user, systemd sandbox | The gateway is a high-value trust boundary |
| Bot endpoint compromise/exposure | Private network path and gateway-held credential | Bot-side auth must remain authoritative |
| Secret leakage through Git/logs | Blank `.env.example`, environment files ignored, redact credentials | Rotate any credential that was previously exposed |

## Current status

The dashboard currently uses HTTP mode. Redis mode is not implemented end-to-end. Do not claim that Redis removes the bot HTTP hop: in the proposed phase 1 design, only the gateway uses HTTP to reach the bot.
