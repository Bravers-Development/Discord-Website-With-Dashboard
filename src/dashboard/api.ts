import { ANTINUKE_EVENTS, BOT_API_ENABLED } from "./config";
import type {
  ServerStats,
  ServerMember,
  ServerChannel,
  ServerRole,
  BotProfile,
  BotStats,
  AntinukeConfig,
  WhitelistEntry,
  GreetConfig,
  AuditEntry,
  AutomodConfig,
  BlacklistBypassConfig,
  BlacklistWordsConfig,
  AutoroleConfig,
  CustomRolesConfig,
  GuildCustomization,
  ProdConfigResponse,
  ProdConfigSaveResponse,
} from "./types";

/**
 * Thin client for the Bravers bot's REST API.
 *
 * All requests go to /api/bot/... (the same-origin server-side API proxy).
 * The proxy holds BOT_API_BASE and BOT_API_SECRET server-side.
 * Browser authenticates via X-Discord-Token (Discord access_token in sessionStorage).
 */

function getDiscordToken(): string {
  try {
    return sessionStorage.getItem("discord_access_token") ?? "";
  } catch {
    return "";
  }
}

interface BotApiErrorPayload {
  error?: unknown;
  message?: unknown;
  detail?: unknown;
  retry_after?: unknown;
}

export class BotApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly retryAfter?: string,
  ) {
    super(message);
    this.name = "BotApiError";
  }
}

export function getBotApiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof BotApiError)) {
    if (!(error instanceof Error) || !error.message) return fallback;
    if (error.message === "ANTINUKE_NO_EVENTS") {
      return "Select at least one Antinuke event before enabling protection.";
    }
    if (error.message === "NOT_AUTHENTICATED") {
      return "Your Discord session has expired. Please log in again.";
    }
    if (error.message === "BOT_API_OFFLINE") {
      return "The bot API is currently unavailable. Please try again shortly.";
    }
    return error.message;
  }

  const message = error.message;
  switch (error.status) {
    case 400:
      return message || "The request is invalid. Check the selected Antinuke events and try again.";
    case 403:
      return message || "You do not have permission to make this change, or your server plan does not allow it.";
    case 409:
      return message || "Complete the required server setup before making this change.";
    case 429:
      if (error.retryAfter && Number.isFinite(Number(error.retryAfter))) {
        return `Rate limited. Please wait ${error.retryAfter} seconds and try again.`;
      }
      return "Rate limited. Please wait before trying again.";
    default:
      return message || fallback;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getDiscordToken();
  if (!token) throw new Error("NOT_AUTHENTICATED");

  const method = (init.method ?? "GET").toUpperCase();
  const rateLimitKey = `${token}:${method}:${path}`;
  const rateLimit = requestRateLimits.get(rateLimitKey);
  if (rateLimit && Date.now() < rateLimit.retryAt) {
    const retryAfter = Math.ceil((rateLimit.retryAt - Date.now()) / 1000);
    throw new BotApiError(rateLimit.status, rateLimit.message, String(retryAfter));
  }
  if (rateLimit) requestRateLimits.delete(rateLimitKey);

  let tokenCache = responseCache.get(token);
  if (!tokenCache) {
    tokenCache = new Map();
    responseCache.set(token, tokenCache);
  }

  try {
    if (method === "GET") {
      const cached = tokenCache.get(path) as Promise<T> | undefined;
      if (cached) return cloneResponse(await cached);

      const pending = fetchRequest<T>(path, init, token);
      tokenCache.set(path, pending);
      try {
        return cloneResponse(await pending);
      } catch (error: unknown) {
        if (tokenCache.get(path) === pending) tokenCache.delete(path);
        throw error;
      }
    }

    const result = await fetchRequest<T>(path, init, token);
    const guildId = path.match(/^\/guilds\/(\d+)(?:\/|$)/)?.[1];
    if (guildId) {
      const guildPathPrefix = `/guilds/${guildId}/`;
      for (const cachedPath of tokenCache.keys()) {
        if (cachedPath.startsWith(guildPathPrefix)) tokenCache.delete(cachedPath);
      }
    }
    return result;
  } catch (error: unknown) {
    if (error instanceof BotApiError && (error.status === 429 || (method === "GET" && error.status === 404))) {
      const retryAfter = error.status === 429
        ? parseRetryAfterSeconds(error.retryAfter) ?? 60
        : 30;
      requestRateLimits.set(rateLimitKey, {
        retryAt: Date.now() + retryAfter * 1000,
        status: error.status,
        message: error.message,
      });
    }
    throw error;
  }
}

const responseCache = new Map<string, Map<string, Promise<unknown>>>();
const requestRateLimits = new Map<string, { retryAt: number; status: number; message: string }>();

export function clearDashboardApiCache(): void {
  responseCache.clear();
  requestRateLimits.clear();
}

function cloneResponse<T>(value: T): T {
  return value === undefined ? value : structuredClone(value);
}

function parseRetryAfterSeconds(value: string | undefined): number | null {
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.ceil(seconds);
  const retryAt = Date.parse(value);
  if (!Number.isFinite(retryAt)) return null;
  return Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
}

async function fetchRequest<T>(path: string, init: RequestInit, token: string): Promise<T> {
  const res = await fetch(`/api/bot${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Discord-Token": token,
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    let payload: BotApiErrorPayload = {};
    try {
      payload = await res.json() as BotApiErrorPayload;
    } catch {
      // Some upstream errors have no JSON response body.
    }
    const responseMessage = [payload.message, payload.error, payload.detail]
      .find((value): value is string => typeof value === "string" && value.length > 0);
    const retryAfterHeader = res.headers.get("Retry-After");
    const retryAfterBody = typeof payload.retry_after === "string" || typeof payload.retry_after === "number"
      ? String(payload.retry_after)
      : undefined;
    const retryAfter = parseRetryAfterSeconds(retryAfterHeader ?? retryAfterBody);

    if (res.status === 503) throw new Error("BOT_API_OFFLINE");
    if (res.status === 401) throw new Error("NOT_AUTHENTICATED");
    throw new BotApiError(
      res.status,
      responseMessage ?? "",
      res.status === 429 ? String(retryAfter ?? 60) : undefined,
    );
  }
  if (res.status === 204 || res.status === 205) return undefined as T;
  return (await res.json()) as T;
}

/**
 * Like request(), but bypasses the BOT_API_ENABLED flag.
 * Use for all critical antinuke / premium / config endpoints that must
 * always hit the real bot API and never silently return mock data.
 */
async function requireBotApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  return request<T>(path, init);
}

// ─── MOCK DATA ─────────────────────────────────────────────────────────────

const mockMembers: ServerMember[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `100000000000000${i}`,
  username: ["nova", "kira", "atlas", "sage", "phoenix", "raven", "ember", "vex"][i],
  displayName: ["Nova", "Kira", "Atlas", "Sage", "Phoenix", "Raven", "Ember", "Vex"][i],
  avatar: null,
  topRole: i === 0 ? "Owner" : i < 3 ? "Admin" : i < 5 ? "Moderator" : "Member",
  permissions: i < 3 ? "8" : "0",
  isBot: false,
  rank: 100 - i * 10,
}));

const mockChannels: ServerChannel[] = [
  { id: "1", name: "general", type: 0, permissions: "0", dangerous: false },
  { id: "2", name: "staff-chat", type: 0, permissions: "8", dangerous: true },
  { id: "3", name: "logs", type: 0, permissions: "32", dangerous: true },
];

const mockRoles: ServerRole[] = [
  { id: "1", name: "Owner", color: 0xff3355, position: 100, permissions: "8", dangerous: true, memberCount: 1 },
  { id: "2", name: "Admin", color: 0x9933ff, position: 90, permissions: "8", dangerous: true, memberCount: 3 },
  { id: "3", name: "Mod", color: 0x3355ff, position: 70, permissions: "10240", dangerous: true, memberCount: 5 },
  { id: "4", name: "Member", color: 0x99aab5, position: 1, permissions: "0", dangerous: false, memberCount: 412 },
];

const _mockGreet = (): GreetConfig => ({
  isPremium: false,
  maxSlots: 1,
  slots: [
    {
      slotIndex: 0,
      enabled: false,
      channelId: null,
      useV2Components: false,
      type: "embed",
      message: "",
      autoDeleteDuration: null,
      embed: {
        message: "",
        title: "Welcome {user_name}!",
        description: "Hey {user}, welcome to **{server_name}**, we're now {server_membercount} strong.",
        color: "#9933ff",
        image: null,
        thumbnail: null,
        buttons: [],
        template: "classic_card",
        footer_text: null,
        author_name: null,
      },
    },
  ],
});

const _mockAntinuke = (): AntinukeConfig => ({
  enabled: false,
  events: {},
  whitelist: [],
  extraOwnerIds: [],
});

// ─── PUBLIC API ─────────────────────────────────────────────────────────────

export const dashApi = {
  // ── Bot & global reads ───────────────────────────────────────────────────

  async getBotStats(): Promise<BotStats> {
    if (!BOT_API_ENABLED)
      return { ws_latency: null, redis_latency: null, redis_status: "offline", server_count: 0, uptime_seconds: null };
    return requireBotApi(`/bot/stats`);
  },

  // ── Guild reads ──────────────────────────────────────────────────────────

  async getServerStats(guildId: string): Promise<ServerStats> {
    if (!BOT_API_ENABLED)
      return { memberCount: 421, onlineCount: 87, channelCount: 24, roleCount: 11, boostLevel: 2 };
    return requireBotApi(`/guilds/${guildId}/stats`);
  },

  async getMembers(guildId: string): Promise<ServerMember[]> {
    if (!BOT_API_ENABLED) return mockMembers;
    return request(`/guilds/${guildId}/members`);
  },

  async getGuildMembers(guildId: string): Promise<ServerMember[]> {
    return requireBotApi(`/guilds/${guildId}/members`);
  },

  async getGuildMember(guildId: string, userId: string): Promise<ServerMember> {
    return requireBotApi(`/guilds/${guildId}/members/${userId}`);
  },

  async getChannels(guildId: string): Promise<ServerChannel[]> {
    if (!BOT_API_ENABLED) return mockChannels;
    return request(`/guilds/${guildId}/channels`);
  },

  async getRoles(guildId: string): Promise<ServerRole[]> {
    if (!BOT_API_ENABLED) return mockRoles;
    return request(`/guilds/${guildId}/roles`);
  },

  async getGuildRoles(guildId: string): Promise<ServerRole[]> {
    return requireBotApi(`/guilds/${guildId}/roles`);
  },

  async getGuildChannels(guildId: string): Promise<ServerChannel[]> {
    return requireBotApi(`/guilds/${guildId}/channels`);
  },

  async getBotProfile(guildId: string): Promise<BotProfile> {
    if (!BOT_API_ENABLED)
      return { avatar: null, banner: null, nickname: "Bravers", description: "", prefix: "?" };
    return request(`/guilds/${guildId}/bot-profile`);
  },

  async getGuildCustomization(guildId: string): Promise<GuildCustomization> {
    return requireBotApi(`/guilds/${guildId}/customize`);
  },

  async saveGuildCustomization(
    guildId: string,
    data: Partial<Pick<GuildCustomization, "nickname" | "avatar" | "banner">>,
  ): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/customize`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async resetGuildCustomization(guildId: string): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/customize/reset`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async isPremium(guildId: string): Promise<{ premium: boolean; guild_premium?: boolean; owner_premium?: boolean }> {
    return requireBotApi(`/guilds/${guildId}/premium`);
  },

  async isUserPremium(): Promise<{ premium: boolean }> {
    return requireBotApi(`/user/premium`);
  },

  async getAuditLog(guildId: string): Promise<AuditEntry[]> {
    if (!BOT_API_ENABLED)
      return [
        {
          id: "1",
          actorId: "1000000000000001",
          actorName: "Nova",
          actorAvatar: null,
          actorRole: "owner",
          action: "Enabled antinuke",
          timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        },
      ];
    return request(`/guilds/${guildId}/audit-log`);
  },

  async getCustomRoles(guildId: string): Promise<CustomRolesConfig> {
    if (!BOT_API_ENABLED) return { mainRoles: {}, customRoles: [], reqRoleId: null, maxCustom: 6 };
    return request(`/guilds/${guildId}/custom-roles`);
  },

  // ── Antinuke ─────────────────────────────────────────────────────────────

  async getAntinuke(guildId: string): Promise<AntinukeConfig> {
    return requireBotApi(`/guilds/${guildId}/antinuke`);
  },

  /** Save the antinuke enabled flag + per-event toggles only */
  async saveAntinukeEvents(
    guildId: string,
    data: { enabled: boolean; events: AntinukeConfig["events"] },
  ): Promise<void> {
    const events: AntinukeConfig["events"] = {};
    for (const { key } of ANTINUKE_EVENTS) {
      events[key] = Boolean(data.events && data.events[key]);
    }
    if (data.enabled && !Object.values(events).some(Boolean)) {
      throw new Error("ANTINUKE_NO_EVENTS");
    }

    await requireBotApi(`/guilds/${guildId}/antinuke/events`, {
      method: "PUT",
      body: JSON.stringify({ enabled: data.enabled, events }),
    });
  },

  /** Upsert a whitelist entry - creates or updates the user's per-event permissions */
  async saveWhitelistEntry(guildId: string, entry: WhitelistEntry): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/whitelist/${entry.userId}`, {
      method: "PUT",
      body: JSON.stringify(entry),
    });
  },

  async deleteWhitelistEntry(guildId: string, userId: string): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/whitelist/${userId}`, { method: "DELETE" });
  },

  async addExtraOwner(guildId: string, userId: string): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/extraowners`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
  },

  async removeExtraOwner(guildId: string, userId: string): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/extraowners/${userId}`, { method: "DELETE" });
  },

  // ── Antinuke Mode ─────────────────────────────────────────────────────────

  async getAntinukeMode(guildId: string): Promise<{ mode: number }> {
    return requireBotApi(`/guilds/${guildId}/antinuke/mode`);
  },

  async setAntinukeMode(guildId: string, mode: number): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/mode`, {
      method: "PUT",
      body: JSON.stringify({ mode }),
    });
  },

  async getProdConfig(guildId: string): Promise<ProdConfigResponse> {
    return requireBotApi(`/guilds/${guildId}/antinuke/prod-config`);
  },

  async saveProdConfig(guildId: string, data: Record<string, number>): Promise<ProdConfigSaveResponse> {
    return requireBotApi(`/guilds/${guildId}/antinuke/prod-config`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async resetProdConfig(guildId: string): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/prod-config`, { method: "DELETE" });
  },

  // ── Antinuke Limit System ─────────────────────────────────────────────────

  async getAntinukeLimits(guildId: string): Promise<import("./types").AntinukeLimitsConfig> {
    return requireBotApi(`/guilds/${guildId}/antinuke/limits`);
  },

  async saveAntinukeLimits(
    guildId: string,
    data: import("./types").AntinukeLimitsConfig,
  ): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/limits`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // ── Antinuke Instant Punishment Events ────────────────────────────────────

  async getInstantEvents(guildId: string): Promise<import("./types").InstantEventsConfig> {
    return requireBotApi(`/guilds/${guildId}/antinuke/instant-events`);
  },

  async saveInstantEvents(
    guildId: string,
    data: Partial<import("./types").InstantEventsConfig>,
  ): Promise<void> {
    await requireBotApi(`/guilds/${guildId}/antinuke/instant-events`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // ── Greet ─────────────────────────────────────────────────────────────────

  async getGreet(guildId: string): Promise<GreetConfig> {
    if (!BOT_API_ENABLED) return _mockGreet();
    return request(`/guilds/${guildId}/greet`);
  },

  async saveGreetSlot(
    guildId: string,
    slotIndex: number,
    data: GreetConfig["slots"][number],
  ): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/greet`, {
      method: "PUT",
      body: JSON.stringify({ ...data, slotIndex }),
    });
  },

  // ── Bot profile ───────────────────────────────────────────────────────────

  async saveBotProfile(guildId: string, data: BotProfile): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/bot-profile`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async resetBotProfile(guildId: string): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/bot-profile/reset`, { method: "POST" });
  },

  // ── Misc ──────────────────────────────────────────────────────────────────

  async reloadBot(guildId: string): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/reload`, { method: "POST" });
  },

  // ── AutoMod ───────────────────────────────────────────────────────────────

  async getAutomod(guildId: string): Promise<AutomodConfig> {
    if (!BOT_API_ENABLED)
      return { enabled: false, punishments: {}, logChannelId: null, ignoredChannels: [], ignoredRoles: [], bypassedUsers: [] };
    return request(`/guilds/${guildId}/automod`);
  },

  async saveAutomod(guildId: string, data: AutomodConfig): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/automod`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // ── Word Blacklist ───────────────────────────────────────────────────────

  async getBlacklistWords(guildId: string): Promise<BlacklistWordsConfig> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words`);
  },

  async addBlacklistWord(guildId: string, word: string): Promise<{ ok: true; wordCount: number }> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words`, {
      method: "POST",
      body: JSON.stringify({ word }),
    });
  },

  async removeBlacklistWord(guildId: string, word: string): Promise<{ ok: true; wordCount: number }> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words/${encodeURIComponent(word)}`, {
      method: "DELETE",
    });
  },

  async resetBlacklistWords(guildId: string): Promise<{ ok: true; removed: number }> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words/reset`, { method: "POST" });
  },

  async getBlacklistBypass(guildId: string): Promise<BlacklistBypassConfig> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words/bypass`);
  },

  async addBlacklistBypassRole(guildId: string, roleId: string): Promise<{ ok: true; exemptRoleCount: number }> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words/bypass/roles`, {
      method: "POST",
      body: JSON.stringify({ roleId }),
    });
  },

  async removeBlacklistBypassRole(guildId: string, roleId: string): Promise<{ ok: true; exemptRoleCount: number }> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words/bypass/roles/${encodeURIComponent(roleId)}`, {
      method: "DELETE",
    });
  },

  async addBlacklistBypassChannel(guildId: string, channelId: string): Promise<{ ok: true; exemptChannelCount: number }> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words/bypass/channels`, {
      method: "POST",
      body: JSON.stringify({ channelId }),
    });
  },

  async removeBlacklistBypassChannel(guildId: string, channelId: string): Promise<{ ok: true; exemptChannelCount: number }> {
    return requireBotApi(`/guilds/${guildId}/blacklist-words/bypass/channels/${encodeURIComponent(channelId)}`, {
      method: "DELETE",
    });
  },

  // ── AutoRole ──────────────────────────────────────────────────────────────

  async getAutorole(guildId: string): Promise<AutoroleConfig> {
    if (!BOT_API_ENABLED) return { humans: [], bots: [] };
    return request(`/guilds/${guildId}/autorole`);
  },

  async saveAutorole(guildId: string, data: AutoroleConfig): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/autorole`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // ── Custom Roles CRUD ─────────────────────────────────────────────────────

  async getCustomRolesConfig(guildId: string): Promise<CustomRolesConfig> {
    if (!BOT_API_ENABLED) return { mainRoles: {}, customRoles: [], reqRoleId: null, maxCustom: 6 };
    return request(`/guilds/${guildId}/custom-roles`);
  },

  async saveMainRoles(
    guildId: string,
    data: { mainRoles: Record<string, string | null>; reqRoleId: string | null },
  ): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/custom-roles/main`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async createCustomRoleEntry(guildId: string, name: string, roleId: string): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/custom-roles/${encodeURIComponent(name)}`, {
      method: "POST",
      body: JSON.stringify({ roleId }),
    });
  },

  async deleteCustomRoleEntry(guildId: string, name: string): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/custom-roles/${encodeURIComponent(name)}`, {
      method: "DELETE",
    });
  },

  async resetCustomRoles(guildId: string): Promise<void> {
    if (!BOT_API_ENABLED) return;
    await request(`/guilds/${guildId}/custom-roles/reset`, { method: "POST" });
  },
};
