/**
 * Shared bot API handler used by the self-hosted Node server.
 * ─────────────────────
 * Server-side proxy - the only way the browser can
 * reach the bot API.
 *
 * Security guarantees:
 *   1. BOT_API_SECRET is a server-side env var - never bundled into the browser JS
 *   2. Every request is authenticated against Discord's API server-side
 *      (the browser sends its Discord access_token via X-Discord-Token header)
 *   3. Guild permissions are verified server-side; Antinuke writes additionally
 *      require the owner or a member ranked above the bot's highest role
 *   4. CORS is locked to ALLOWED_ORIGINS (local development origins by default)
 *
 * Configure these server environment variables:
 *   BOT_API_BASE    = http://YOUR_PTERODACTYL_IP:8080
 *   BOT_API_SECRET  = (must match BOT_API_SECRET in the bot's .env)
 *   ALLOWED_ORIGINS = https://your-production-domain.example
 *   DASHBOARD_COMMAND_LOG_WEBHOOK_1 / DASHBOARD_COMMAND_LOG_WEBHOOK_2 = Discord log webhooks
 */

import type { ApiRequest, ApiResponse, ServerEnvironment } from '../runtime';

const DISCORD_API     = 'https://discord.com/api/v10';

// ── Permission bits - mirrors config.ts hasAdminAccess() exactly ──────────
const ADMINISTRATOR = 8n;   // 1n << 3n  (Discord ADMINISTRATOR bit)
const MANAGE_GUILD  = 32n;  // 1n << 5n  (Discord MANAGE_GUILD bit)

function hasAdminAccess(permissions: string, owner: boolean): boolean {
  if (owner) return true;
  try {
    const p = BigInt(permissions);
    return (
      (p & ADMINISTRATOR) === ADMINISTRATOR ||
      (p & MANAGE_GUILD)  === MANAGE_GUILD
    );
  } catch {
    return false;
  }
}

interface AntinukeMember {
  id: string;
  rank: number;
}

function parseRank(value: unknown): number | null {
  const rank = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(rank) ? rank : null;
}

function isAntinukeMember(value: unknown): value is AntinukeMember {
  if (typeof value !== 'object' || value === null) return false;
  const member = value as Record<string, unknown>;
  return typeof member.id === 'string' && parseRank(member.rank) !== null;
}

function isAntinukeRoute(path: string): boolean {
  return /^guilds\/\d+\/antinuke(?:\/|$)/.test(path);
}

function isCustomizeRoute(path: string): boolean {
  return /^guilds\/\d+\/customize(?:\/reset)?$/.test(path);
}

function isAntinukeWrite(method: string, path: string): boolean {
  return method !== 'GET' && method !== 'HEAD' && isAntinukeRoute(path);
}

interface GuildRole {
  id: string;
  name: string;
  position: number;
  permissions: string;
  dangerous?: boolean;
}

function isGuildRole(value: unknown): value is GuildRole {
  if (typeof value !== 'object' || value === null) return false;
  const role = value as Record<string, unknown>;
  return typeof role.id === 'string' &&
    typeof role.name === 'string' &&
    typeof role.position === 'number' &&
    Number.isFinite(role.position) &&
    typeof role.permissions === 'string' &&
    (role.dangerous === undefined || typeof role.dangerous === 'boolean');
}

const AUTOROLE_DANGEROUS_PERMISSIONS = [
  1n << 1n, 1n << 2n, 1n << 3n, 1n << 4n, 1n << 5n, 1n << 7n,
  1n << 13n, 1n << 17n, 1n << 27n, 1n << 28n, 1n << 29n, 1n << 30n,
  1n << 33n, 1n << 34n, 1n << 40n,
];

function hasAutoroleDangerousPermissions(role: GuildRole): boolean {
  if (role.dangerous) return true;
  try {
    const permissions = BigInt(role.permissions);
    return AUTOROLE_DANGEROUS_PERMISSIONS.some((bit) => (permissions & bit) === bit);
  } catch {
    return true;
  }
}

function isAutoroleWrite(method: string, path: string): boolean {
  return method === 'PUT' && /^guilds\/\d+\/autorole$/.test(path);
}

function isCustomRolesMainWrite(method: string, path: string): boolean {
  return method === 'PUT' && /^guilds\/\d+\/custom-roles\/main$/.test(path);
}

function isCustomRoleCreate(method: string, path: string): boolean {
  if (method !== 'POST') return false;
  const match = path.match(/^guilds\/\d+\/custom-roles\/([a-z0-9]+)$/);
  return Boolean(match && match[1] !== 'main' && match[1] !== 'reset');
}

function readAutoroleSelection(body: unknown): { humans: string[]; bots: string[] } | null {
  let value = body;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (typeof value !== 'object' || value === null) return null;
  const config = value as Record<string, unknown>;
  if (!Array.isArray(config.humans) || !Array.isArray(config.bots)) return null;
  if (![...config.humans, ...config.bots].every((id) => typeof id === 'string')) return null;
  if (config.humans.length > 10 || config.bots.length > 10) return null;
  return {
    humans: [...new Set(config.humans as string[])],
    bots: [...new Set(config.bots as string[])],
  };
}

function readCustomRoleSelection(body: unknown, path: string): string[] | null {
  let value = body;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (typeof value !== 'object' || value === null) return null;
  const request = value as Record<string, unknown>;

  if (isCustomRolesMainWrite('PUT', path)) {
    if (typeof request.mainRoles !== 'object' || request.mainRoles === null || Array.isArray(request.mainRoles)) {
      return null;
    }
    if (request.reqRoleId !== null && typeof request.reqRoleId !== 'string') return null;
    const mainRoles = request.mainRoles as Record<string, unknown>;
    const slotIds: unknown[] = ['staff', 'girl', 'vip', 'guest', 'frnd']
      .map((slot) => mainRoles[slot]);
    if (!slotIds.every((roleId) =>
      roleId === null || roleId === undefined || (typeof roleId === 'string' && roleId.length > 0)
    )) return null;
    const roleIds = [
      ...slotIds.filter((roleId): roleId is string => typeof roleId === 'string'),
      ...(request.reqRoleId === null ? [] : [request.reqRoleId as string]),
    ];
    return [...new Set(roleIds)];
  }

  if (isCustomRoleCreate('POST', path) && typeof request.roleId === 'string' && request.roleId.length > 0) {
    return [request.roleId];
  }
  return null;
}

interface BotApiConfig {
  botApiBase: string;
  botApiSecret: string;
  discordClientId: string;
  allowedOrigins: ReadonlySet<string>;
  commandLogWebhooks: (string | undefined)[];
}

function getBotApiConfig(env: ServerEnvironment): BotApiConfig {
  return {
    botApiBase: env.BOT_API_BASE ?? '',
    botApiSecret: env.BOT_API_SECRET ?? '',
    discordClientId:
      env.DISCORD_CLIENT_ID ?? '1196511938323173479',
    allowedOrigins: new Set(
      (env.ALLOWED_ORIGINS ?? 'http://localhost:8080,http://127.0.0.1:8080')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
    commandLogWebhooks: [
      env.DASHBOARD_COMMAND_LOG_WEBHOOK_1,
      env.DASHBOARD_COMMAND_LOG_WEBHOOK_2,
    ],
  };
}

async function fetchGuildRolesForWrite(
  guildId: string,
  userId: string,
  config: BotApiConfig,
): Promise<GuildRole[] | null> {
  let response: Response;
  try {
    response = await fetch(`${config.botApiBase}/api/guilds/${guildId}/roles`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.botApiSecret}`,
        'X-Discord-User-Id': userId,
      },
    });
  } catch {
    return null;
  }
  if (!response.ok) return null;

  let roles: unknown;
  try {
    roles = await response.json();
  } catch {
    return null;
  }
  return Array.isArray(roles) && roles.every(isGuildRole) ? roles : null;
}

async function fetchActorTopRolePosition(
  guildId: string,
  userId: string,
  config: BotApiConfig,
): Promise<number | null> {
  let response: Response;
  try {
    response = await fetch(`${config.botApiBase}/api/guilds/${guildId}/members`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.botApiSecret}`,
        'X-Discord-User-Id': userId,
      },
    });
  } catch {
    return null;
  }
  if (!response.ok) return null;

  let members: unknown;
  try {
    members = await response.json();
  } catch {
    return null;
  }
  if (!Array.isArray(members) || !members.every(isAntinukeMember)) return null;
  return parseRank(members.find((member) => member.id === userId)?.rank);
}

interface DiscordGuild {
  id: string;
  permissions: string;
  owner: boolean;
  name?: string;
}

interface DiscordUser {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
  discriminator?: string;
}

interface CachedAuth {
  result: DiscordAuthResult;
  expiresAt: number;
}

type DiscordAuthResult =
  | { user: DiscordUser; userGuilds: DiscordGuild[] }
  | { status: 401 | 429 | 502; error: string; retryAfter?: string };

const TOKEN_CACHE_TTL_MS = 120_000;
const MAX_TOKEN_CACHE_ENTRIES = 500;
const tokenCache = new Map<string, CachedAuth>();
const authRequests = new Map<string, Promise<DiscordAuthResult>>();

function cacheDiscordAuth(discordToken: string, result: DiscordAuthResult, ttlMs: number): void {
  const now = Date.now();
  for (const [token, entry] of tokenCache) {
    if (now >= entry.expiresAt) tokenCache.delete(token);
  }
  while (tokenCache.size >= MAX_TOKEN_CACHE_ENTRIES) {
    const oldestToken = tokenCache.keys().next().value;
    if (oldestToken === undefined) break;
    tokenCache.delete(oldestToken);
  }
  tokenCache.set(discordToken, { result, expiresAt: now + ttlMs });
}

function retryAfterMs(retryAfter: string): number {
  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;

  const retryAt = Date.parse(retryAfter);
  return Number.isNaN(retryAt) ? 60_000 : Math.max(0, retryAt - Date.now());
}

async function verifyDiscordToken(discordToken: string): Promise<DiscordAuthResult> {
  const cached = tokenCache.get(discordToken);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.result;
  }
  if (cached) tokenCache.delete(discordToken);

  const pending = authRequests.get(discordToken);
  if (pending) return pending;

  const request = (async (): Promise<DiscordAuthResult> => {
    try {
      const authHeaders = { Authorization: `Bearer ${discordToken}` };
      const [userRes, guildsRes] = await Promise.all([
        fetch(`${DISCORD_API}/users/@me`, { headers: authHeaders }),
        fetch(`${DISCORD_API}/users/@me/guilds`, { headers: authHeaders }),
      ]);

      if (!userRes.ok || !guildsRes.ok) {
        const limited = userRes.status === 429 ? userRes : guildsRes.status === 429 ? guildsRes : null;
        if (limited) {
          const retryAfter = limited.headers.get('Retry-After') ?? '60';
          const result: DiscordAuthResult = {
            status: 429,
            error: 'Rate limited. Please wait.',
            retryAfter,
          };
          cacheDiscordAuth(discordToken, result, retryAfterMs(retryAfter));
          return result;
        }
        return {
          status: 401,
          error: 'Invalid or expired Discord session. Please log in again.',
        };
      }

      const user: DiscordUser = await userRes.json();
      const userGuilds: DiscordGuild[] = await guildsRes.json();
      const result: DiscordAuthResult = { user, userGuilds };
      cacheDiscordAuth(discordToken, result, TOKEN_CACHE_TTL_MS);
      return result;
    } catch {
      return { status: 502, error: 'Failed to verify Discord identity' };
    }
  })();

  authRequests.set(discordToken, request);
  try {
    return await request;
  } finally {
    if (authRequests.get(discordToken) === request) authRequests.delete(discordToken);
  }
}

function discordAvatarUrl(user: DiscordUser): string {
  if (user.avatar) {
    const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
  }
  const discriminator = user.discriminator ?? '0';
  const index =
    discriminator === '0'
      ? Number((BigInt(user.id) >> 22n) % 6n)
      : Number.parseInt(discriminator, 10) % 5;
  return `https://cdn.discordapp.com/embed/avatars/${Number.isFinite(index) ? index : 0}.png`;
}

function safeLogText(value: string, maxLength: number): string {
  return value.replaceAll('@', '@\u200b').replace(/[\r\n]/g, ' ').slice(0, maxLength);
}

function summarizeChanges(body: string | undefined): string {
  if (!body) return 'No setting values submitted';

  try {
    const value: unknown = JSON.parse(body);
    const changes: string[] = [];
    const collect = (item: unknown, keyPath: string): void => {
      if (changes.length >= 15) return;
      if (item === null || typeof item === 'boolean' || typeof item === 'number') {
        changes.push(`${keyPath}=${String(item)}`);
      } else if (Array.isArray(item)) {
        changes.push(`${keyPath} (${item.length} item${item.length === 1 ? '' : 's'})`);
      } else if (typeof item === 'object') {
        for (const [key, child] of Object.entries(item)) {
          collect(child, keyPath ? `${keyPath}.${key}` : key);
          if (changes.length >= 15) break;
        }
      }
    };

    collect(value, '');
    return changes.length ? changes.join(', ') : 'Settings updated';
  } catch {
    return 'Settings updated';
  }
}

function safeLogAction(path: string, guildId: string): string {
  return path
    .replace(`guilds/${guildId}`, 'guilds/{guildId}')
    .replace(/\/(whitelist|extraowners)\/[^/]+(?=\/|$)/g, '/$1/{id}')
    .replace(/\/blacklist-words\/bypass\/(roles|channels)\/[^/]+(?=\/|$)/, '/blacklist-words/bypass/$1/{id}')
    .replace(/\/blacklist-words\/(?!reset(?:\/|$)|bypass(?:\/|$))[^/]+(?=\/|$)/, '/blacklist-words/{word}')
    .replace(/\/custom-roles\/(?!main(?:\/|$)|reset(?:\/|$))[^/]+(?=\/|$)/, '/custom-roles/{role}');
}

function isDiscordWebhookUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      url.hostname === 'discord.com' &&
      url.pathname.startsWith('/api/webhooks/');
  } catch {
    return false;
  }
}

async function logDashboardMutation(
  user: DiscordUser,
  guild: DiscordGuild,
  guildId: string,
  action: string,
  method: string,
  body: string | undefined,
  config: BotApiConfig,
): Promise<void> {
  const webhookUrls = config.commandLogWebhooks
    .filter((url): url is string => typeof url === 'string' && isDiscordWebhookUrl(url));
  if (webhookUrls.length !== 2) {
    console.error('Dashboard command log webhook secrets are missing or invalid');
    return;
  }

  const embed = {
    title: 'Dashboard Command Log',
    color: 0x5865f2,
    fields: [
      { name: 'User', value: safeLogText(user.global_name || user.username || 'Unknown', 100), inline: true },
      { name: 'User ID', value: user.id, inline: true },
      { name: 'Guild', value: safeLogText(guild.name || 'Unknown', 100), inline: true },
      { name: 'Guild ID', value: guildId, inline: true },
      { name: 'Action', value: safeLogText(safeLogAction(action, guildId), 200), inline: false },
      { name: 'Method', value: method, inline: true },
      { name: 'Changed settings', value: safeLogText(summarizeChanges(body), 1000), inline: false },
    ],
    timestamp: new Date().toISOString(),
  };

  await Promise.all(webhookUrls.map(async (url, index) => {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'Bravers Dashboard Logs',
          avatar_url: 'https://braversbot.vercel.app/bravers-logo.png',
          allowed_mentions: { parse: [] },
          embeds: [embed],
        }),
        signal: AbortSignal.timeout(5000),
      });
      await response.text();
      if (!response.ok) {
        console.error(`Dashboard command log webhook ${index + 1} failed`, {
          status: response.status,
        });
      }
    } catch {
      console.error(`Dashboard command log webhook ${index + 1} could not be reached`);
    }
  }));
}

// ── CORS helper ───────────────────────────────────────────────────────────
function applyCors(res: ApiResponse, origin: string, allowedOrigins: ReadonlySet<string>): void {
  // Only echo back the origin if it's on the allow-list
  const allowed = allowedOrigins.has(origin) ? origin : [...allowedOrigins][0] ?? '';
  res.setHeader('Access-Control-Allow-Origin', allowed);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Discord-Token');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS');
  res.setHeader('Vary', 'Origin');
}

// ── Main handler ──────────────────────────────────────────────────────────
export async function handleBotApiRequest(req: ApiRequest, res: ApiResponse, env: ServerEnvironment) {
  const config = getBotApiConfig(env);
  const origin = (req.headers['origin'] as string) ?? '';
  applyCors(res, origin, config.allowedOrigins);

  // Handle CORS preflight
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (origin && !config.allowedOrigins.has(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  // ── Step 1: Require bot to be configured server-side ─────────────────
  if (!config.botApiBase || !config.botApiSecret) {
    return res.status(503).json({ error: 'BOT_API_OFFLINE' });
  }

  // ── Step 2: Require a Discord identity token from the browser ─────────
  const discordToken = (req.headers['x-discord-token'] as string) ?? '';
  if (!discordToken) {
    return res.status(401).json({ error: 'Missing X-Discord-Token header' });
  }

  // ── Step 3: Verify identity + fetch real guild list from Discord ───────
  //    This is a server-to-server call - the secret never touches the browser
  const auth = await verifyDiscordToken(discordToken);
  if ('status' in auth) {
    if (auth.status === 429) {
      const retry = auth.retryAfter ?? '60';
      res.setHeader('Retry-After', retry);
      return res.status(429).json({ error: auth.error, retry_after: Number(retry) });
    }
    return res.status(auth.status).json({ error: auth.error });
  }
  const { user, userGuilds } = auth;

  // ── Step 4: Enforce guild-level permissions server-side ───────────────
  const pathParts: string[] = Array.isArray(req.query.path)
    ? req.query.path
    : req.query.path
    ? [req.query.path as string]
    : [];
  const urlPath = pathParts.join('/');

  // Extract guild_id if this is a guild-specific endpoint
  // e.g. "guilds/123456789/antinuke" → guildId = "123456789"
  const guildMatch = urlPath.match(/^guilds\/(\d+)/);
  const antinukeRoute = isAntinukeRoute(urlPath);
  const customizeRoute = isCustomizeRoute(urlPath);
  const memberListRead = req.method === 'GET' && /^guilds\/\d+\/members$/.test(urlPath);
  const memberProfileRead = req.method === 'GET' && /^guilds\/\d+\/members\/\d+$/.test(urlPath);
  if (guildMatch) {
    const guildId = guildMatch[1];
    const guild = userGuilds.find((g) => g.id === guildId);

    if (!guild) {
      return res.status(403).json({ error: 'You are not a member of this guild' });
    }
    if (!hasAdminAccess(guild.permissions, guild.owner) && !antinukeRoute && !memberListRead && !memberProfileRead) {
      return res.status(403).json({
        error: 'You need Manage Server or Administrator permission in this guild',
      });
    }

    if (customizeRoute && req.method !== 'GET' && !guild.owner) {
      return res.status(403).json({ error: 'Only the server owner can edit the bot profile' });
    }

    const hasAdmin = hasAdminAccess(guild.permissions, guild.owner);
    const needsHierarchyCheck = !guild.owner && (
      isAntinukeWrite(req.method as string, urlPath) ||
      (!hasAdmin && (antinukeRoute || memberListRead || memberProfileRead))
    );

    // Antinuke writes and non-admin Antinuke viewers use the top-role check,
    // not OAuth's Administrator / Manage Server flags.
    if (needsHierarchyCheck) {
      let membersRes: Response;
      try {
        membersRes = await fetch(`${config.botApiBase}/api/guilds/${guildMatch[1]}/members`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.botApiSecret}`,
            'X-Discord-User-Id': user.id,
          },
        });
      } catch {
        return res.status(502).json({ error: 'Could not verify antinuke role hierarchy' });
      }

      if (!membersRes.ok) {
        return res.status(502).json({ error: 'Could not verify antinuke role hierarchy' });
      }

      let members: unknown;
      try {
        members = await membersRes.json();
      } catch {
        return res.status(502).json({ error: 'Could not verify antinuke role hierarchy' });
      }

      if (!Array.isArray(members) || !members.every(isAntinukeMember)) {
        return res.status(502).json({ error: 'Could not verify antinuke role hierarchy' });
      }
      const actor = members.find((member) => member.id === user.id);
      const bravers = members.find((member) => member.id === config.discordClientId);
      const actorRank = parseRank(actor?.rank);
      const braversRank = parseRank(bravers?.rank);
      if (actorRank === null || braversRank === null || actorRank <= braversRank) {
        return res.status(403).json({
          error: 'Only the server owner or a member with a higher top role than Bravers can access or change Antinuke settings',
        });
      }
    }
  }

  if (guildMatch && isAutoroleWrite(req.method as string, urlPath)) {
    const selection = readAutoroleSelection(req.body);
    if (!selection) {
      return res.status(400).json({ error: 'AutoRole must include human and bot role ID arrays' });
    }
    const selectedRoleIds = [...new Set([...selection.humans, ...selection.bots])];

    let rolesRes: Response;
    try {
      rolesRes = await fetch(`${config.botApiBase}/api/guilds/${guildMatch[1]}/roles`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.botApiSecret}`,
          'X-Discord-User-Id': user.id,
        },
      });
    } catch {
      return res.status(502).json({ error: 'Could not verify AutoRole permissions' });
    }
    if (!rolesRes.ok) {
      return res.status(502).json({ error: 'Could not verify AutoRole permissions' });
    }

    let roles: unknown;
    try {
      roles = await rolesRes.json();
    } catch {
      return res.status(502).json({ error: 'Could not verify AutoRole permissions' });
    }
    if (!Array.isArray(roles) || !roles.every(isGuildRole)) {
      return res.status(502).json({ error: 'Could not verify AutoRole permissions' });
    }

    const selectedRoles = selectedRoleIds.map((id) => roles.find((role) => role.id === id));
    if (selectedRoles.some((role) => !role)) {
      return res.status(400).json({ error: 'One or more selected AutoRole roles no longer exist' });
    }
    if (selectedRoles.some((role) => role?.name === '@everyone' || (role && hasAutoroleDangerousPermissions(role)))) {
      return res.status(403).json({ error: 'AutoRole cannot assign roles with dangerous permissions' });
    }

    const guild = userGuilds.find((item) => item.id === guildMatch[1]);
    if (!guild?.owner) {
      let membersRes: Response;
      try {
        membersRes = await fetch(`${config.botApiBase}/api/guilds/${guildMatch[1]}/members`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.botApiSecret}`,
            'X-Discord-User-Id': user.id,
          },
        });
      } catch {
        return res.status(502).json({ error: 'Could not verify your highest server role' });
      }
      if (!membersRes.ok) {
        return res.status(502).json({ error: 'Could not verify your highest server role' });
      }

      let members: unknown;
      try {
        members = await membersRes.json();
      } catch {
        return res.status(502).json({ error: 'Could not verify your highest server role' });
      }
      if (!Array.isArray(members) || !members.every(isAntinukeMember)) {
        return res.status(502).json({ error: 'Could not verify your highest server role' });
      }
      const actor = members.find((member) => member.id === user.id);
      const actorRank = parseRank(actor?.rank);
      if (actorRank === null || selectedRoles.some((role) => role && role.position >= actorRank)) {
        return res.status(403).json({ error: 'AutoRole can only assign roles below your highest role' });
      }
    }
  }

  if (
    guildMatch &&
    (isCustomRolesMainWrite(req.method as string, urlPath) || isCustomRoleCreate(req.method as string, urlPath))
  ) {
    const selectedRoleIds = readCustomRoleSelection(req.body, urlPath);
    if (!selectedRoleIds) {
      return res.status(400).json({ error: 'Custom-role settings must include valid role IDs' });
    }

    const roles = await fetchGuildRolesForWrite(guildMatch[1], user.id, config);
    if (!roles) {
      return res.status(502).json({ error: 'Could not verify custom-role permissions' });
    }
    const selectedRoles = selectedRoleIds.map((id) => roles.find((role) => role.id === id));
    if (selectedRoles.some((role) => !role)) {
      return res.status(400).json({ error: 'One or more selected custom roles no longer exist' });
    }
    if (selectedRoles.some((role) => role?.name === '@everyone')) {
      return res.status(403).json({ error: 'The @everyone role cannot be used for custom roles' });
    }

    const guild = userGuilds.find((item) => item.id === guildMatch[1]);
    if (!guild?.owner) {
      const actorTopRolePosition = await fetchActorTopRolePosition(guildMatch[1], user.id, config);
      if (actorTopRolePosition === null) {
        return res.status(502).json({ error: 'Could not verify your highest server role' });
      }
      if (selectedRoles.some((role) => role && role.position >= actorTopRolePosition)) {
        return res.status(403).json({ error: 'Custom roles must be below your highest server role' });
      }
    }
  }

  // ── Step 5: Proxy to the real bot with the server-side secret ─────────
  // Forward any query string parameters (except 'path' which is the catch-all segment)
  const queryParams = new URLSearchParams();
  for (const [key, val] of Object.entries(req.query as Record<string, string | string[]>)) {
    if (key === 'path') continue;
    if (Array.isArray(val)) val.forEach((v) => queryParams.append(key, v));
    else queryParams.set(key, val);
  }
  const queryStr = queryParams.toString();
  const botUrl = `${config.botApiBase}/api/${urlPath}${queryStr ? `?${queryStr}` : ''}`;

  let bodyStr: string | undefined;
  if (
    req.method !== 'GET' &&
    req.method !== 'HEAD' &&
    req.body !== undefined &&
    req.body !== null
  ) {
    bodyStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  }

  let botRes: Response;
  try {
    botRes = await fetch(botUrl, {
      method: req.method as string,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.botApiSecret}`,
        'X-Discord-User-Id': user.id,
        'X-Discord-User-Name': encodeURIComponent(user.global_name || user.username || 'Dashboard User'),
        'X-Discord-User-Avatar': encodeURIComponent(discordAvatarUrl(user)),
      },
      ...(bodyStr !== undefined ? { body: bodyStr } : {}),
    });
  } catch {
    return res.status(502).json({ error: 'Bot API unreachable' });
  }

  // Forward rate-limit headers if the bot returns them
  const retryAfter = botRes.headers.get('Retry-After');
  if (retryAfter) res.setHeader('Retry-After', retryAfter);

  // Forward the bot's status code and JSON body back to the browser
  let data: unknown;
  try {
    data = await botRes.json();
  } catch {
    data = {};
  }

  if (botRes.ok && req.method !== 'GET' && req.method !== 'HEAD' && guildMatch) {
    const guild = userGuilds.find((entry) => entry.id === guildMatch[1]);
    if (guild) {
      await logDashboardMutation(user, guild, guild.id, urlPath, req.method as string, bodyStr, config);
    }
  }

  return res.status(botRes.status).json(data);
}

