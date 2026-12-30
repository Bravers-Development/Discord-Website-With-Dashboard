# ADR 0001: Versioned Redis command envelope

## Status

Proposed contract; Redis transport is not active.

## Decision

Keep the initial contract in `packages/contracts/src/redis.ts`. Use `dash:commands` with consumer group `gateway` and a shared `dash:responses` stream keyed by `corrId`. This avoids one Redis key per response while keeping correlation explicit. Envelopes carry schema version, idempotency ID, correlation ID, command, optional guild ID, typed payload, timestamps, nonce, capability, and HMAC signature.

Canonical JSON recursively sorts object keys, preserves array order, uses JSON string escaping, and emits no whitespace. Sign the canonical envelope with the `sig` field omitted. Responses use the same canonicalization and are signed independently.

## Scope and limitations

Phase 1 wraps the existing bot HTTP request shape as `bot.http.request`. It does not claim per-operation least privilege: the gateway must validate method/path against a reviewed allowlist and apply capability policy before forwarding. A later contract version should promote individual operations to named commands and mirror each bot payload schema. The bot source is not present here, so bot-side signature, capability, and idempotency verification remain required follow-up work.

## Consequences

- Schema changes require an explicit version change and coordinated rollout.
- Redis credentials, TLS material, HMAC secret, and bot HTTP token remain blank in the public example environment file.
- Redis transport stays disabled until the gateway and integration smoke test are implemented.
