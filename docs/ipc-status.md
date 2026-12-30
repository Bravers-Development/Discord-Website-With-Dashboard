# IPC status

| `IPC_MODE` | Status | Meaning |
| --- | --- | --- |
| `http` | **Active** | Existing dashboard backend to bot HTTP API path. |
| `redis` | **Not active** | Reserved for the Redis Streams gateway; do not enable in production yet. |

The Redis contract is in `packages/contracts/src/redis.ts`. Configuration validation is in `scripts/preflight.ts`. The round-trip smoke command intentionally fails while Redis mode is selected because the gateway consumer, response publisher, and dashboard Redis client are not implemented in this checkout yet.

## Required gate order

| Order | Gate | Error | Current state |
| --- | --- | --- | --- |
| 1 | Contract schema version matches | `E_SCHEMA_MISMATCH` | Static check exists |
| 2 | Redis `PING` over TLS | `E_REDIS_DOWN` | Not implemented |
| 3 | TLS chain and client certificate | `E_TLS_INVALID` | File/config check only |
| 4 | ACL identity is scoped, not `default` | `E_ACL_UNSCOPED` | Not implemented |
| 5 | AOF persistence is enabled | `E_PERSISTENCE_OFF` | Not implemented |
| 6 | HMAC key is at least 32 bytes | `E_HMAC_MISSING` | Static check exists |
| 7 | Fresh gateway heartbeat | `E_GATEWAY_DOWN` | Not implemented |
| 8 | Bot health endpoint returns 200 | `E_BOT_UNREACHABLE` | Not implemented |
| 9 | Bot registry signature and expiry | `E_BOT_UNREGISTERED` | Not implemented |
| 10 | Live bot session | `E_NO_SESSION` | Not implemented |
| 11 | Capability allows command | `E_NOT_ALLOWED` | Contract table only |
| 12 | Guild authorization entry | `E_GUILD_DENIED` | Not implemented |
| 13 | Per-guild command rate limit | `E_RATE_LIMITED` | Not implemented |
| 14 | Nonce is unseen | `E_REPLAYED` | Not implemented |
| 15 | HMAC verifies on command | `E_BAD_SIG` | Canonicalization helper only |

`preflight.ts` currently reports configuration checks and explicitly fails Redis mode because live Redis, ACL, AOF, registry/session, and gateway checks do not exist yet. `smoke-ipc.ts` also fails in Redis mode. These are deliberate blocking states, not temporary green checks.

Before changing the default or enabling Redis mode, all of the following must be true:

1. Gateway and dashboard Redis producers/consumers use the shared contract and schema version.
2. Redis 6+ ACL users are verified with isolated key patterns and only required commands.
3. TLS certificate chain and client certificates validate from both service hosts.
4. A signed HMAC request/response round-trip, replay rejection, idempotency retry, and every defined error code pass in integration CI.
5. The gateway can reach the existing bot HTTP endpoint with its gateway-only token.
6. `npm run preflight` and `npm run smoke:ipc` pass against the intended production-like configuration.
7. The dashboard backend and gateway systemd services run with separate users and least-privilege environment files.

Do not interpret a passing configuration-only preflight as a successful IPC test. `IPC_MODE` remains `http` by default until the real smoke test completes.
