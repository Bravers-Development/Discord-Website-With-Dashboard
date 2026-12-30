import { z } from 'zod';

export const IPC_SCHEMA_VERSION = 1 as const;
export const COMMAND_STREAM = 'dash:commands' as const;
export const COMMAND_CONSUMER_GROUP = 'gateway' as const;
export const RESPONSE_STREAM = 'dash:responses' as const;

const Id = z.string().regex(/^[A-Za-z0-9_-]{16,64}$/);
const Snowflake = z.string().regex(/^\d{16,22}$/);
const JsonValue: z.ZodType<unknown> = z.lazy(() => z.union([
  z.string(), z.number().finite(), z.boolean(), z.null(), z.array(JsonValue),
  z.record(z.string(), JsonValue),
]));

// Phase 1 carries existing bot HTTP requests without changing their semantics.
// Gateway path/method policy must still be allowlisted before forwarding.
export const BotHttpCommandPayload = z.object({
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  path: z.string().regex(/^(?:guilds|user|bot)\/[A-Za-z0-9_./:%-]{1,512}$/),
  query: z.record(z.string(), z.union([z.string(), z.array(z.string())])).default({}),
  body: JsonValue.optional(),
}).strict();

export const CommandPayloads = {
  'bot.http.request': BotHttpCommandPayload,
} as const;

export type CommandName = keyof typeof CommandPayloads;
export const AllowedCommands = Object.keys(CommandPayloads) as CommandName[];

export const CommandEnvelope = z.object({
  v: z.literal(IPC_SCHEMA_VERSION),
  id: Id,
  corrId: Id,
  cmd: z.enum(['bot.http.request']),
  guildId: Snowflake.optional(),
  payload: BotHttpCommandPayload,
  issuedAt: z.number().int().nonnegative(),
  expiresAt: z.number().int().positive(),
  nonce: Id,
  capability: z.string().min(32).max(512),
  sig: z.string().regex(/^[a-f0-9]{64}$/),
}).strict();

export const ResponseEnvelope = z.object({
  v: z.literal(IPC_SCHEMA_VERSION),
  id: Id,
  corrId: Id,
  cmd: z.string().regex(/^bot\.http\.request\.result$/),
  guildId: Snowflake.optional(),
  payload: z.object({
    status: z.number().int().min(100).max(599),
    body: JsonValue.optional(),
    error: z.enum(['E_UNKNOWN_CMD', 'E_BAD_SIG', 'E_EXPIRED', 'E_REPLAYED', 'E_NOT_ALLOWED', 'E_BOT_HTTP', 'E_TIMEOUT']).optional(),
  }).strict(),
  issuedAt: z.number().int().nonnegative(),
  expiresAt: z.number().int().positive(),
  nonce: Id,
  sig: z.string().regex(/^[a-f0-9]{64}$/),
}).strict();

export type CommandEnvelope = z.infer<typeof CommandEnvelope>;
export type ResponseEnvelope = z.infer<typeof ResponseEnvelope>;

export const ErrorCodes = [
  'E_UNKNOWN_CMD', 'E_BAD_SIG', 'E_EXPIRED', 'E_REPLAYED',
  'E_NOT_ALLOWED', 'E_BOT_HTTP', 'E_TIMEOUT',
] as const;

export const CapabilityTable = {
  owner: ['bot.http.request'],
  administrator: ['bot.http.request'],
  manager: ['bot.http.request'],
  member: [],
} as const satisfies Record<string, readonly CommandName[]>;

/** Canonical JSON: recursively sorted object keys, array order preserved, no whitespace. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}
