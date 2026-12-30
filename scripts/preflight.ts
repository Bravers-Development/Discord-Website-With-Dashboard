import { access } from 'node:fs/promises';
import { IPC_SCHEMA_VERSION } from '../packages/contracts/src/redis';

const mode = (process.env.IPC_MODE ?? 'http').toLowerCase();
const requiredRedisVariables = [
  'REDIS_URL',
  'REDIS_TLS_CA',
  'REDIS_CLIENT_CERT',
  'REDIS_CLIENT_KEY',
  'REDIS_ACL_USER_GATEWAY',
  'REDIS_ACL_PASS_GATEWAY',
  'REDIS_ACL_USER_DASH',
  'REDIS_ACL_PASS_DASH',
  'HMAC_SECRET',
  'BOT_HTTP_BASE_URL',
  'BOT_HTTP_TOKEN',
  'SCHEMA_VERSION',
] as const;

if (mode !== 'http' && mode !== 'redis') {
  console.error(`Invalid IPC_MODE=${mode}; expected "http" or "redis".`);
  process.exit(2);
}

if (mode === 'http') {
  console.log('IPC_MODE=http: current HTTP transport remains active. Redis IPC is not enabled.');
  process.exit(0);
}

const failures: Array<{ gate: string; code: string; detail: string }> = [];
const missing = requiredRedisVariables.filter((name) => !process.env[name]?.trim());
if (missing.length) failures.push({ gate: 'Configuration', code: 'E_CONFIG_MISSING', detail: missing.join(', ') });
if (process.env.SCHEMA_VERSION !== String(IPC_SCHEMA_VERSION)) {
  failures.push({ gate: 'Schema match', code: 'E_SCHEMA_MISMATCH', detail: `Expected ${IPC_SCHEMA_VERSION}` });
}
if (!process.env.REDIS_URL?.startsWith('rediss://')) {
  failures.push({ gate: 'TLS URL', code: 'E_TLS_INVALID', detail: 'REDIS_URL must use rediss://' });
}
if (Buffer.byteLength(process.env.HMAC_SECRET ?? '', 'utf8') < 32) {
  failures.push({ gate: 'HMAC key', code: 'E_HMAC_MISSING', detail: 'HMAC_SECRET must contain at least 32 bytes' });
}
for (const name of ['REDIS_TLS_CA', 'REDIS_CLIENT_CERT', 'REDIS_CLIENT_KEY'] as const) {
  const path = process.env[name];
  if (path) {
    try { await access(path); }
    catch { failures.push({ gate: 'TLS files', code: 'E_TLS_INVALID', detail: `${name} is not readable: ${path}` }); }
  }
}

// These checks require the gateway/Redis transport, which is not implemented yet.
failures.push(
  { gate: 'Redis reachable / ACL / AOF', code: 'E_REDIS_DOWN', detail: 'Redis PING, ACL WHOAMI, and persistence checks are not implemented' },
  { gate: 'Gateway and bot readiness', code: 'E_GATEWAY_DOWN', detail: 'Gateway heartbeat, registry, session, and bot health checks are not implemented' },
);

console.table(failures.map(({ gate, code, detail }) => ({ gate, status: 'FAIL', code, detail })));
console.error('IPC_MODE=redis is blocked until runtime checks and smoke-ipc pass.');
process.exit(1);
import { access } from 'node:fs/promises';
import { IPC_SCHEMA_VERSION } from '../packages/contracts/src/redis';

