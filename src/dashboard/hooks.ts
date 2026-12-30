import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { dashApi } from "./api";
import { FREE_LIMITS, PREMIUM_LIMITS, hasAdminAccess } from "./config";
import type { DashGuild, GuildAccess } from "./types";

/** Filter user's guilds to only those where they're owner or have admin/manage_guild. */
export function useManagedGuilds() {
  const { user } = useAuth();
  const guilds: DashGuild[] = (user?.guilds || []).filter((g) =>
    hasAdminAccess(g.permissions, g.owner)
  );
  return guilds;
}

export function useGuild(guildId: string | undefined): DashGuild | null {
  const guilds = useManagedGuilds();
  if (!guildId) return null;
  return guilds.find((g) => g.id === guildId) || null;
}

/**
 * Cache premium status per guild to avoid redundant API calls when navigating
 * between dashboard pages. Cache lives for 5 minutes.
 */
const premiumCache = new Map<string, { value: boolean; expiresAt: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function useIsPremium(guildId: string | undefined) {
  const { isUserPremium } = useAuth();
  const [guildPremium, setGuildPremium] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const fetchedId = useRef<string | undefined>(undefined);

  useEffect(() => {
    let active = true;
    if (!guildId) {
      setLoading(false);
      return;
    }

    // Check cache first
    const cached = premiumCache.get(guildId);
    if (cached && Date.now() < cached.expiresAt) {
      setGuildPremium(cached.value);
      setLoading(false);
      return;
    }

    if (fetchedId.current === guildId) return;
    fetchedId.current = guildId;

    dashApi
      .isPremium(guildId)
      .then((r) => {
        if (active) {
          setGuildPremium(r.premium);
          premiumCache.set(guildId, { value: r.premium, expiresAt: Date.now() + CACHE_TTL });
        }
      })
      .catch(() => active && setGuildPremium(false))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [guildId]);

  // Either the guild has premium OR the logged-in user personally has it
  const premium = guildPremium || isUserPremium;
  return { premium, guildPremium, isUserPremium, loading, limits: premium ? PREMIUM_LIMITS : FREE_LIMITS };
}

/**
 * Derive the user's access level for a guild from the OAuth permissions bitmask.
 * Extra-owner status would require a bot API call (expensive); for now we check
 * the OAuth permissions only. The bot enforces the real check server-side.
 */
export function useGuildAccess(guildId: string | undefined) {
  const guild = useGuild(guildId);
  const { premium } = useIsPremium(guildId);

  if (!guild) {
    return { access: null as GuildAccess | null, loading: false };
  }

  const isOwner = !!guild.owner;
  const isAdmin = hasAdminAccess(guild.permissions, guild.owner);

  const access: GuildAccess = {
    canView: true,
    canEdit: isAdmin,
    isOwner,
    isExtraOwner: false, // resolved server-side by the bot
    isAdmin,
    premium,
    dashboardLocked: false,
    capabilities: {
      botProfile: { view: true, edit: isOwner },
      antinuke: { view: true, edit: isOwner },
      greet: { view: true, edit: isAdmin },
      customRoles: { view: true, edit: isAdmin },
      auditLog: { view: isOwner, edit: false },
      extraOwners: { view: true, edit: isOwner },
    },
  };

  return { access, loading: false };
}

/** Invalidate the premium cache for a guild (e.g., after a subscription change). */
export function invalidatePremiumCache(guildId: string) {
  premiumCache.delete(guildId);
}
