/**
 * Dashboard global configuration.
 *
 * BOT_API_ENABLED: Set VITE_BOT_API_ENABLED=true at build time
 *   â†’ Environment Variables when the bot is online.
 *   When false (default for local dev), all dashboard calls return mock/placeholder data.
 *
 * The actual BOT_API_BASE and BOT_API_SECRET are server-side only environment
 * variables consumed server-side by the Node API server.
 * They are intentionally NOT prefixed with VITE_ and will never appear in the
 * browser JavaScript bundle.
 */

export const DASHBOARD_LOCKED = false;

/** True when the bot is running and the server-side API proxy is configured. */
export const BOT_API_ENABLED =
  (import.meta.env.VITE_BOT_API_ENABLED as string | undefined) === "true";

export const DISCORD_CLIENT_ID =
  (import.meta.env.VITE_DISCORD_CLIENT_ID as string | undefined) || "1196511938323173479";

export const FREE_LIMITS = {
  whitelistTotal: 5,
  whitelistEventScopes: 2,
  customRoles: 5,
  individualEventToggles: false,
  greetSlots: 1,
} as const;

export const PREMIUM_LIMITS = {
  whitelistTotal: 40,
  whitelistEventScopes: Infinity,
  customRoles: 15,
  individualEventToggles: true,
  greetSlots: 3,
} as const;

// Keys match the bot's EVENT_COL_MAP short names (anti_mysql.py)
export const ANTINUKE_EVENTS = [
  { key: "ban",      label: "Member Ban",        desc: "Punishes mass bans" },
  { key: "kick",     label: "Member Kick",       desc: "Punishes mass kicks" },
  { key: "prune",    label: "Prune",             desc: "Punishes member pruning" },
  { key: "botadd",   label: "Bot Add",           desc: "Blocks unauthorized bots" },
  { key: "serverup", label: "Server Update",     desc: "Protects guild settings" },
  { key: "memup",    label: "Member Update",     desc: "Protects member roles/nick" },
  { key: "chcr",     label: "Channel Create",    desc: "Blocks mass channel creation" },
  { key: "chdl",     label: "Channel Delete",    desc: "Blocks mass channel deletion" },
  { key: "chup",     label: "Channel Update",    desc: "Protects channel settings" },
  { key: "rlcr",     label: "Role Create",       desc: "Blocks mass role creation" },
  { key: "rldl",     label: "Role Delete",       desc: "Blocks mass role deletion" },
  { key: "rlup",     label: "Role Update",       desc: "Protects role permissions" },
  { key: "integ",    label: "Integration",       desc: "Protects integrations/webhooks" },
  { key: "meneve",   label: "@everyone Mention", desc: "Blocks @everyone abuse" },
  { key: "mngweb",   label: "Webhook Manage",    desc: "Blocks webhook creation/edit" },
] as const;

export const ANTINUKE_LIMIT_EVENT_KEYS = [
  "ban", "kick", "rlcr", "rldl", "chcr", "chdl", "meneve", "rlup", "mngweb", "integ",
] as const;

export const DANGEROUS_PERMISSIONS = {
  ADMINISTRATOR: 1n << 3n,
  MANAGE_GUILD: 1n << 5n,
  VIEW_AUDIT_LOG: 1n << 7n,
  MANAGE_ROLES: 1n << 28n,
  MANAGE_CHANNELS: 1n << 4n,
  MANAGE_WEBHOOKS: 1n << 29n,
  KICK_MEMBERS: 1n << 1n,
  BAN_MEMBERS: 1n << 2n,
  MENTION_EVERYONE: 1n << 17n,
  MANAGE_MESSAGES: 1n << 13n,
  MANAGE_NICKNAMES: 1n << 27n,
  MODERATE_MEMBERS: 1n << 40n,
  MANAGE_EVENTS: 1n << 33n,
  MANAGE_THREADS: 1n << 34n,
  MANAGE_EXPRESSIONS: 1n << 30n,
} as const;

export function hasDangerousPermission(permissionsStr: string): boolean {
  try {
    const p = BigInt(permissionsStr);
    return Object.values(DANGEROUS_PERMISSIONS).some((bit) => (p & bit) === bit);
  } catch {
    return true;
  }
}

export function hasAdminAccess(permissionsStr: string, owner: boolean): boolean {
  if (owner) return true;
  try {
    const p = BigInt(permissionsStr);
    return (
      (p & DANGEROUS_PERMISSIONS.ADMINISTRATOR) === DANGEROUS_PERMISSIONS.ADMINISTRATOR ||
      (p & DANGEROUS_PERMISSIONS.MANAGE_GUILD) === DANGEROUS_PERMISSIONS.MANAGE_GUILD
    );
  } catch {
    return false;
  }
}

/** Greet template definitions */
export const GREET_TEMPLATES = [
  {
    id: "classic_card",
    label: "Classic Card",
    desc: "Clean card with user avatar, welcome text, and server name",
    gradient: "from-indigo-600 to-purple-700",
  },
  {
    id: "dark_neon",
    label: "Dark Neon",
    desc: "Dark background with vibrant neon accents",
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    id: "soft_gradient",
    label: "Soft Gradient",
    desc: "Pastel gradient with rounded elements",
    gradient: "from-pink-400 to-rose-500",
  },
  {
    id: "retro_banner",
    label: "Retro Banner",
    desc: "Bold retro style with large text and server icon",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    id: "minimal_glass",
    label: "Minimal Glass",
    desc: "Glassmorphism card with frosted background",
    gradient: "from-slate-600 to-slate-800",
  },
  {
    id: "galaxy",
    label: "Galaxy",
    desc: "Space-themed with stars and nebula colors",
    gradient: "from-violet-600 to-indigo-900",
  },
] as const;
