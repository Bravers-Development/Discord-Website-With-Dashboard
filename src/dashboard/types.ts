export interface DashGuild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
  botPresent?: boolean;
  premium?: boolean;
}

export interface ModuleCapability {
  view: boolean;
  edit: boolean;
}

export interface GuildAccess {
  canView: boolean;
  canEdit: boolean;
  isOwner: boolean;
  isExtraOwner: boolean;
  isAdmin: boolean;
  premium: boolean;
  dashboardLocked: boolean;
  capabilities: {
    botProfile: ModuleCapability;
    antinuke: ModuleCapability;
    greet: ModuleCapability;
    customRoles: ModuleCapability;
    auditLog: ModuleCapability;
    extraOwners: ModuleCapability;
  };
}

export interface ServerMember {
  id: string;
  username: string;
  displayName: string;
  avatar: string | null;
  topRole: string;
  permissions: string;
  isBot: boolean;
  rank: number;
}

export interface ServerChannel {
  id: string;
  name: string;
  type: number;
  permissions: string;
  dangerous: boolean;
}

export interface ServerRole {
  id: string;
  name: string;
  color: number;
  position: number;
  permissions: string;
  dangerous: boolean;
  memberCount: number;
}

export interface ServerStats {
  memberCount: number;
  onlineCount: number;
  channelCount: number;
  roleCount: number;
  boostLevel: number;
}

export interface BotProfile {
  avatar: string | null;
  banner: string | null;
  nickname: string;
  description: string;
  prefix: string;
}

export interface GuildCustomization {
  nickname: string | null;
  avatar: string | null;
  banner: string | null;
  isPremium: boolean;
  guildPremium: boolean;
  ownerPremium: boolean;
}

export interface BotStats {
  ws_latency: number | null;
  redis_latency: number | null;
  redis_status: "online" | "offline";
  server_count: number;
  uptime_seconds: number | null;
}

// ── Antinuke ──────────────────────────────────────────────────────────────────

/** Per-event booleans matching the bot's EVENT_COL_MAP keys */
export interface AntinukeEvents {
  ban?: boolean;
  kick?: boolean;
  botadd?: boolean;
  chcr?: boolean;
  chdl?: boolean;
  chup?: boolean;
  rlcr?: boolean;
  rldl?: boolean;
  rlup?: boolean;
  memup?: boolean;
  serverup?: boolean;
  meneve?: boolean;
  mngweb?: boolean;
  integ?: boolean;
  prune?: boolean;
}

/** Per-event whitelist entry for a single user - mirrors the whitelisted_users table */
export interface WhitelistEntry {
  userId: string;
  // These keys match VALID_PERMISSION_COLS in anti_mysql.py
  ban: boolean;
  kick: boolean;
  prune: boolean;
  botadd: boolean;
  serverup: boolean;
  memup: boolean;
  chcr: boolean;
  chdl: boolean;
  chup: boolean;
  rlcr: boolean;
  rlup: boolean;
  rldl: boolean;
  integ: boolean;
  meneve: boolean;
  mngweb: boolean;
  vanity: boolean;
}

export interface AntinukeConfig {
  enabled: boolean;
  /** Keys are the short event names (ban, kick, chcr…) not the ev_ prefixed DB columns */
  events: AntinukeEvents;
  whitelist: WhitelistEntry[];
  extraOwnerIds: string[];
}

/** 0=Strict, 1=Production, 2=Limit System */
export type AntinukeMode = 0 | 1 | 2;

export interface ProdConfigSchemaEntry {
  min: number;
  max: number;
  default: number;
  recommended: string;
}

export interface ProdConfigResponse {
  ok: boolean;
  premium_required: boolean;
  can_edit: boolean;
  schema: Record<string, ProdConfigSchemaEntry>;
  overrides: Record<string, number>;
  effective: Record<string, number>;
}

export interface ProdConfigSaveResponse {
  ok: boolean;
  saved: number;
  rejected_keys: string[];
}

export interface LimitEventConfig {
  /** Number of triggers before punishment. 0 = instant (only ev_meneve). */
  threshold: number;
  action: "ban" | "kick" | "timeout" | "derank";
}

/** Map of ev_* event key → limit config. All 10 keys are always present. */
export type AntinukeLimitsConfig = Record<string, LimitEventConfig>;

/** All ip_* instant-punishment event flags. */
export interface InstantEventsConfig {
  // Free events
  ip_botadd: boolean;
  ip_prune: boolean;
  ip_memup_danger: boolean;
  ip_memup_danger_add: boolean;
  ip_guild_vanity: boolean;
  // Premium-only events
  ip_guild_rename: boolean;
  ip_guild_icon: boolean;
  ip_role_rename: boolean;
  ip_ch_rename: boolean;
  ip_emoji_delete: boolean;
  ip_emoji_rename: boolean;
}

// ── Greet / Welcomer ──────────────────────────────────────────────────────────

export interface GreetEmbed {
  message: string;
  title: string;
  description: string;
  color: string;
  image: string | null;
  thumbnail: string | null;
  buttons: Array<{ label: string; url: string; style: "primary" | "secondary" | "link" }>;
  template: string;
  footer_text: string | null;
  author_name: string | null;
}

export interface GreetSlot {
  slotIndex: number;
  enabled: boolean;
  channelId: string | null;
  useV2Components: boolean;
  type: "simple" | "embed";
  message: string;
  autoDeleteDuration: number | null;
  embed: GreetEmbed;
}

export interface GreetConfig {
  isPremium: boolean;
  maxSlots: number;
  slots: GreetSlot[];
}

export interface GuildBotSettings {
  nickname: string | null;
  about_me: string | null;
  avatar_url: string | null;
}

export interface CustomRole {
  id: string;
  name: string;
  roleId: string | null;
  requiredRoleId: string | null;
}

export interface AuditEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorAvatar: string | null;
  actorRole: "owner" | "extra_owner" | "admin" | "mod";
  action: string;
  target?: string;
  timestamp: string;
}

// ── AutoMod ───────────────────────────────────────────────────────────────────

export type AutomodPunishment = "Mute" | "Kick" | "Ban" | "Delete" | "Alert";

export const AUTOMOD_EVENTS = [
  "Anti spam",
  "Anti link",
  "Anti invites",
  "Anti caps",
  "Anti emoji spam",
  "Anti mass mention",
  "Anti NSFW link",
  "Anti Raid",
] as const;

export type AutomodEvent = (typeof AUTOMOD_EVENTS)[number];

export interface AutomodConfig {
  enabled: boolean;
  /** event name → punishment */
  punishments: Partial<Record<AutomodEvent, AutomodPunishment>>;
  logChannelId: string | null;
  ignoredChannels: string[];
  ignoredRoles: string[];
  bypassedUsers: string[];
}

export interface BlacklistWordsConfig {
  words: string[];
  ruleActive: boolean;
  maxWords: number;
  wordCount: number;
  exemptRoleIds: string[];
  exemptChannelIds: string[];
}

export interface BlacklistBypassConfig {
  exemptRoleIds: string[];
  exemptChannelIds: string[];
}

// ── AutoRole ──────────────────────────────────────────────────────────────────

export interface AutoroleConfig {
  /** Role IDs to assign to new human members */
  humans: string[];
  /** Role IDs to assign to new bot accounts */
  bots: string[];
}

// ── Custom Roles ──────────────────────────────────────────────────────────────

export interface CustomRoleMainSlots {
  staff: string | null;
  girl: string | null;
  vip: string | null;
  guest: string | null;
  frnd: string | null;
}

export interface CustomRoleEntry {
  /** Lowercase alphanumeric name used as the command trigger */
  name: string;
  roleId: string | null;
}

export interface CustomRolesConfig {
  mainRoles: Partial<CustomRoleMainSlots>;
  customRoles: CustomRoleEntry[];
  reqRoleId: string | null;
  maxCustom: number;
}
