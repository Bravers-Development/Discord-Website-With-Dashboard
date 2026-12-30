import { useEffect, useRef, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Crown, Sparkles, Shield, Users, Hash, AtSign, Zap,
  Wifi, Database, Server, Clock, CheckCircle2, Loader2, RotateCcw,
  Bot, Star, Lock, Upload, ImagePlus, ArrowRight, ShieldCheck, Ban,
} from "lucide-react";
import { toast } from "sonner";
import ServerLayout from "../ServerLayout";
import { BotApiError, dashApi, getBotApiErrorMessage } from "../api";
import { useGuild, useIsPremium } from "../hooks";
import { DashboardLoading, DashboardError } from "../DashboardStates";
import { BOT_API_ENABLED } from "../config";
import type { GuildCustomization, ServerStats, ServerMember, ServerChannel, ServerRole, BotStats } from "../types";

type BotIdentityFields = Pick<GuildCustomization, "nickname" | "avatar" | "banner">;
type IdentityImageField = "avatar" | "banner";
type IdentityImageTab = "url" | "upload";
const MAX_IDENTITY_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_INLINE_URL_IMAGE_SIZE = 3 * 1024 * 1024;

function isHttpsImageUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function readIdentityImage(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string"
      ? resolve(reader.result)
      : reject(new Error("Could not read the selected image."));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

function IdentityImageEditor({
  field,
  value,
  url,
  error,
  setValue,
  setUrl,
  setError,
}: {
  field: IdentityImageField;
  value: string | null;
  url: string;
  error?: string;
  setValue: (field: IdentityImageField, value: string | null) => void;
  setUrl: (field: IdentityImageField, value: string) => void;
  setError: (field: IdentityImageField, message?: string) => void;
}) {
  const [tab, setTab] = useState<IdentityImageTab>("url");
  const label = field === "avatar" ? "Avatar" : "Banner";

  const previewUrl = () => {
    const nextUrl = url.trim();
    if (!isHttpsImageUrl(nextUrl)) {
      setError(field, "Enter a valid public HTTPS image URL.");
      return;
    }

    const image = new Image();
    image.onload = async () => {
      setError(field);
      try {
        const response = await fetch(nextUrl);
        if (!response.ok) throw new Error(`Image request failed with status ${response.status}.`);
        const blob = await response.blob();
        if (!blob.type.startsWith("image/")) {
          throw new Error("The URL did not return an image.");
        }

        if (blob.size <= MAX_INLINE_URL_IMAGE_SIZE) {
          setValue(field, await readIdentityImage(blob));
        } else {
          setValue(field, nextUrl);
        }
      } catch {
        setValue(field, nextUrl);
      }
    };
    image.onerror = () => setError(field, "Could not load the image preview. Check that the URL is publicly accessible.");
    image.src = nextUrl;
  };

  const selectFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(field, "Choose a valid image file.");
      return;
    }
    if (file.size > MAX_IDENTITY_IMAGE_SIZE) {
      setError(field, "Image must be under 10 MB.");
      return;
    }

    try {
      setValue(field, await readIdentityImage(file));
      setError(field);
    } catch (error: unknown) {
      setError(field, getBotApiErrorMessage(error, "Could not read the selected image."));
    }
  };

  const isLocalUpload = value?.startsWith("data:image/") === true;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Label className="text-xs text-gray-400">{label}</Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setValue(field, null);
            setUrl(field, "");
            setError(field);
          }}
          className="h-7 px-2 text-xs text-gray-400 hover:text-white"
        >
          Clear {label}
        </Button>
      </div>
      <div className="inline-flex rounded-lg border border-white/10 bg-white/[0.03] p-1">
        {(["url", "upload"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={tab === option}
            onClick={() => setTab(option)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === option ? "bg-amber-500/20 text-amber-100" : "text-gray-400 hover:text-white"
            }`}
          >
            {option === "url" ? "Image URL" : "Upload"}
          </button>
        ))}
      </div>
      {tab === "url" ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="url"
            value={url}
            onChange={(event) => {
              setUrl(field, event.target.value);
              setValue(field, event.target.value.trim() || null);
              setError(field);
            }}
            placeholder="https://example.com/image.png"
            className="flex-1 border-white/10 bg-branding-dark/60 text-white placeholder:text-gray-600"
            aria-label={`${label} image URL`}
          />
          <Button type="button" variant="outline" onClick={previewUrl} className="border-white/10">
            Preview
          </Button>
        </div>
      ) : (
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void selectFile(event.dataTransfer.files[0]);
          }}
          className="relative flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-4 text-center hover:border-amber-500/40"
        >
          <Input
            type="file"
            accept="image/*"
            aria-label={`Upload ${label.toLowerCase()}`}
            className="absolute inset-0 h-full cursor-pointer opacity-0"
            onChange={(event) => {
              void selectFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          {isLocalUpload
            ? <img src={value} alt={`Selected ${label.toLowerCase()} preview`} className="mb-2 h-14 max-w-28 rounded-lg object-cover" />
            : <Upload className="mb-2 h-5 w-5 text-amber-300" />}
          <p className="text-xs text-gray-200">{isLocalUpload ? "Choose another image or drop it here" : "Choose an image or drop it here"}</p>
          <p className="mt-1 text-[11px] text-gray-500">Image files under 10 MB</p>
        </div>
      )}
      {error && <p className="text-xs text-red-300" role="alert">{error}</p>}
    </section>
  );
}

function BotIdentitySection({ guildId, owner }: { guildId: string; owner: boolean }) {
  const [current, setCurrent] = useState<BotIdentityFields | null>(null);
  const [draft, setDraft] = useState<BotIdentityFields | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState<{ avatar?: string; banner?: string; general?: string }>({});
  const [reloadKey, setReloadKey] = useState(0);

  const populate = useCallback((data: GuildCustomization) => {
    const fields = { nickname: data.nickname, avatar: data.avatar, banner: data.banner };
    setCurrent(fields);
    setDraft(fields);
    setIsPremium(data.isPremium);
    setAvatarUrl(data.avatar?.startsWith("data:") ? "" : data.avatar ?? "");
    setBannerUrl(data.banner?.startsWith("data:") ? "" : data.banner ?? "");
  }, []);

  useEffect(() => {
    if (!owner) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setLoadError("");
    dashApi.getGuildCustomization(guildId)
      .then((data) => {
        if (active) populate(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const fallback = error instanceof BotApiError && error.status === 405
          ? "The bot API does not currently allow GET /customize (HTTP 405). Enable this endpoint in the bot API before loading Bot Identity."
          : "Failed to load Bot Identity.";
        setLoadError(getBotApiErrorMessage(error, fallback));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [guildId, owner, populate, reloadKey]);

  const setImageValue = (field: IdentityImageField, value: string | null) => {
    setDraft((previous) => previous ? { ...previous, [field]: value } : previous);
  };
  const setImageUrl = (field: IdentityImageField, value: string) => {
    if (field === "avatar") setAvatarUrl(value);
    else setBannerUrl(value);
  };
  const setImageError = (field: IdentityImageField, message?: string) => {
    setErrors((previous) => ({ ...previous, [field]: message }));
  };

  const isDirty = Boolean(current && draft && (
    current.nickname !== draft.nickname ||
    current.avatar !== draft.avatar ||
    current.banner !== draft.banner
  ));

  const handleSave = async () => {
    if (!current || !draft || !owner) return;
    const nextErrors: { avatar?: string; banner?: string } = {};
    for (const field of ["avatar", "banner"] as const) {
      const value = draft[field];
      if (value && !value.startsWith("data:image/") && !isHttpsImageUrl(value)) {
        nextErrors[field] = "Enter a valid public HTTPS image URL.";
      }
    }
    if (nextErrors.avatar || nextErrors.banner) {
      setErrors(nextErrors);
      return;
    }

    const changes: Partial<BotIdentityFields> = {};
    if (draft.nickname !== current.nickname) changes.nickname = draft.nickname;
    if (draft.avatar !== current.avatar) changes.avatar = draft.avatar;
    if (draft.banner !== current.banner) changes.banner = draft.banner;
    if (!Object.keys(changes).length) return;

    setSaving(true);
    setErrors({});
    try {
      await dashApi.saveGuildCustomization(guildId, changes);
      const updated = { ...current, ...changes };
      setCurrent(updated);
      setDraft(updated);
      toast.success("Bot profile updated!");
    } catch (error: unknown) {
      const message = getBotApiErrorMessage(error, "Failed to update the bot profile.");
      setErrors({ general: message });
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("This will remove the bot's custom nickname, avatar and banner in this server. Continue?")) return;
    setResetting(true);
    setErrors({});
    try {
      await dashApi.resetGuildCustomization(guildId);
      const defaults = { nickname: null, avatar: null, banner: null };
      setCurrent(defaults);
      setDraft(defaults);
      setAvatarUrl("");
      setBannerUrl("");
      toast.success("Profile reset to defaults.");
    } catch (error: unknown) {
      const message = getBotApiErrorMessage(error, "Failed to reset the bot profile.");
      setErrors({ general: message });
      toast.error(message);
    } finally {
      setResetting(false);
    }
  };

  const premium = isPremium;

  return (
    <Card className={`p-4 sm:p-5 mb-4 border ${
      premium
        ? "bg-gradient-to-br from-amber-950/40 via-yellow-950/20 to-transparent border-amber-500/25 shadow-[0_0_40px_rgba(251,191,36,0.05)]"
        : "bg-gradient-to-br from-white/[0.02] to-transparent border-white/[0.07]"
    }`}>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${premium ? "bg-gradient-to-br from-amber-400 to-yellow-300" : "bg-white/5"}`}>
            <Bot className={`h-4 w-4 ${premium ? "text-black" : "text-branding-purple"}`} />
          </div>
          <div>
            <h2 className="font-semibold text-white text-sm">Bot Identity</h2>
            <p className="text-[10px] text-gray-500">Customize how Bravers appears in this server</p>
          </div>
        </div>
        {premium && <span className="text-[10px] px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-bold">⭐ Premium</span>}
      </div>

      {!owner ? (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] p-4">
          <p className="text-sm font-medium text-white">Owner access required</p>
          <p className="mt-1 text-xs text-gray-400">Only the server owner can edit Bravers’ nickname, avatar, and banner in this server.</p>
        </div>
      ) : loading ? (
        <div className="flex items-center gap-2 py-6 text-xs text-gray-400">
          <Loader2 className="h-4 w-4 animate-spin text-amber-300" /> Loading bot identity…
        </div>
      ) : loadError ? (
        <div className="rounded-lg border border-red-500/20 bg-red-500/[0.06] p-4">
          <p className="text-sm font-medium text-red-200">Bot Identity unavailable</p>
          <p className="mt-1 text-xs text-red-200/80">{loadError}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => setReloadKey((key) => key + 1)} className="mt-3 border-red-400/20 text-red-200">
            Try again
          </Button>
        </div>
      ) : !premium ? (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] p-4">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <p className="text-sm font-semibold text-white">Premium feature</p>
              <p className="mt-1 text-xs text-gray-400">Premium Guild (any admin) or Premium User (Manage Nicknames + top role above bot) required.</p>
              <a href="/premium" className="mt-2 inline-block text-xs font-semibold text-amber-300 hover:text-amber-200">Explore Premium →</a>
            </div>
          </div>
        </div>
      ) : current && draft ? (
        <div className="space-y-3">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="bot-identity-nickname" className="text-xs text-gray-400">Guild Nickname</Label>
                <span className="text-[10px] text-gray-500">{(draft.nickname ?? "").length}/32</span>
              </div>
              <div className="flex gap-2">
                <Input
                  id="bot-identity-nickname"
                  value={draft.nickname ?? ""}
                  onChange={(event) => setDraft((previous) => previous ? { ...previous, nickname: event.target.value || null } : previous)}
                  maxLength={32}
                  placeholder="Enter server nickname…"
                  className="border-white/10 bg-branding-dark/60 text-white placeholder:text-gray-600"
                />
                <Button type="button" variant="outline" onClick={() => setDraft((previous) => previous ? { ...previous, nickname: null } : previous)} className="border-white/10">
                  Clear
                </Button>
              </div>
              <IdentityImageEditor
                field="avatar"
                value={draft.avatar}
                url={avatarUrl}
                error={errors.avatar}
                setValue={setImageValue}
                setUrl={setImageUrl}
                setError={setImageError}
              />
              <IdentityImageEditor
                field="banner"
                value={draft.banner}
                url={bannerUrl}
                error={errors.banner}
                setValue={setImageValue}
                setUrl={setImageUrl}
                setError={setImageError}
              />
              <p className="text-[11px] leading-relaxed text-amber-200/80">⚠ Server banner requires at least Level 2 boost. Discord will reject it otherwise.</p>
            </div>
            <div className="flex items-center justify-center rounded-xl border border-white/[0.06] bg-black/10 p-3">
              <div className="w-full max-w-sm overflow-hidden rounded-xl border border-white/10 bg-[#313338]">
                <div className="relative h-20 bg-gradient-to-br from-[#4b367c] to-[#202225]">
                  {draft.banner && <img src={draft.banner} alt="" className="h-full w-full object-cover" />}
                  <div className="absolute -bottom-7 left-3 rounded-full bg-[#313338] p-1">
                    <img
                      src={draft.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"}
                      alt="Bot avatar preview"
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  </div>
                </div>
                <div className="px-4 pb-4 pt-9">
                  <p className="text-sm font-semibold text-white">{draft.nickname?.trim() || "Bravers"}</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">Bot · Server profile preview</p>
                </div>
              </div>
            </div>
          </div>
          {errors.general && <p className="rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs text-red-200" role="alert">{errors.general}</p>}
          <div className="flex flex-col-reverse justify-between gap-2 border-t border-white/[0.06] pt-3 sm:flex-row sm:items-center">
            <Button type="button" variant="outline" onClick={() => void handleReset()} disabled={saving || resetting} className="border-red-500/30 text-red-300 hover:bg-red-500/10">
              {resetting ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
              {resetting ? "Resetting…" : "Reset to Defaults"}
            </Button>
            <Button type="button" onClick={() => void handleSave()} disabled={!isDirty || saving || resetting} className="bg-emerald-600 text-white hover:bg-emerald-500">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function LatencyBadge({ ms }: { ms: number | null }) {
  if (ms === null) return <span className="text-[11px] text-gray-500">–</span>;
  const color = ms < 100 ? "text-emerald-400" : ms < 300 ? "text-amber-400" : "text-red-400";
  return <span className={`text-[11px] font-mono font-bold ${color}`}>{ms}ms</span>;
}

function StatusDot({ online }: { online: boolean }) {
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${
        online
          ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
          : "bg-red-500"
      }`}
    />
  );
}

function DangerList({
  title, icon: Icon, items, accent = "text-red-400",
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: Array<{ id: string; label: string; sub: string }>;
  accent?: string;
}) {
  return (
    <Card className="p-4 bg-white/[0.02] border-white/5">
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`h-4 w-4 ${accent}`} />
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <span className="ml-auto text-[10px] text-gray-500 bg-white/5 px-1.5 py-0.5 rounded">{items.length}</span>
      </div>
      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-3 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> All clear
          </p>
        ) : (
          items.map((it) => (
            <div
              key={it.id}
              className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition"
            >
              <span className="text-white truncate">{it.label}</span>
              <span className="text-gray-500 text-[10px] ml-2 shrink-0">{it.sub}</span>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function ServerHome() {
  const { guildId } = useParams<{ guildId: string }>();
  const guild = useGuild(guildId);
  const { premium } = useIsPremium(guildId);

  const [stats, setStats] = useState<ServerStats | null>(null);
  const [botStats, setBotStats] = useState<BotStats | null>(null);
  const [members, setMembers] = useState<ServerMember[]>([]);
  const [channels, setChannels] = useState<ServerChannel[]>([]);
  const [roles, setRoles] = useState<ServerRole[]>([]);
  const [securityStatus, setSecurityStatus] = useState<{
    antinuke: boolean | null;
    automod: boolean | null;
    wordBlacklist: boolean | null;
    mode: number | null;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const statsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true);
    setLoadError(false);
    setSecurityStatus(null);

    (async () => {
      try {
        const s = await dashApi.getServerStats(guildId);
        if (!active) return;
        setStats(s);

        const [m, c, r] = await Promise.all([
          dashApi.getMembers(guildId).catch(() => []),
          dashApi.getChannels(guildId).catch(() => []),
          dashApi.getRoles(guildId).catch(() => []),
        ]);
        if (!active) return;
        setMembers(m as ServerMember[]);
        setChannels(c as ServerChannel[]);
        setRoles(r as ServerRole[]);

        // Fetch protection status without blocking the server overview.
        Promise.all([
          dashApi.getAntinuke(guildId).catch(() => null),
          dashApi.getAntinukeMode(guildId).catch(() => null),
          dashApi.getAutomod(guildId).catch(() => null),
          dashApi.getBlacklistWords(guildId).catch(() => null),
        ]).then(([antinuke, mode, automod, wordBlacklist]) => {
          if (!active) return;
          setSecurityStatus({
            antinuke: antinuke?.enabled ?? null,
            automod: automod?.enabled ?? null,
            wordBlacklist: wordBlacklist?.ruleActive ?? null,
            mode: mode?.mode ?? null,
          });
        });
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, [guildId, reloadKey]);

  useEffect(() => {
    const fetch = () => dashApi.getBotStats().then(setBotStats).catch(() => {});
    fetch();
    statsIntervalRef.current = setInterval(fetch, 30_000);
    return () => {
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
    };
  }, []);

  const admins = members.filter((m) => /admin|owner/i.test(m.topRole));
  const dangerousMembers = members.filter((m) => m.permissions !== "0" && !m.isBot);
  const dangerousChannels = channels.filter((c) => c.dangerous);
  const dangerousRoles = roles.filter((r) => r.dangerous);
  const securityScore = securityStatus &&
    securityStatus.antinuke !== null &&
    securityStatus.automod !== null &&
    securityStatus.wordBlacklist !== null
    ? Math.round(
        (Number(securityStatus.antinuke) +
          Number(securityStatus.automod) +
          Number(securityStatus.wordBlacklist)) / 3 * 100,
      )
    : null;

  const uptimeText = (() => {
    const s = botStats?.uptime_seconds;
    if (!s) return null;
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  })();

  if (loading) {
    return (
      <ServerLayout>
        <Helmet>
          <title>{guild?.name} | Bravers Dashboard</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <DashboardLoading label={`Loading ${guild?.name ?? "server"}`} />
      </ServerLayout>
    );
  }

  if (loadError) {
    return (
      <ServerLayout>
        <Helmet>
          <title>{guild?.name} | Bravers Dashboard</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <DashboardError kind={BOT_API_ENABLED ? "error" : "offline"} onRetry={() => setReloadKey((k) => k + 1)} />
      </ServerLayout>
    );
  }

  return (
    <ServerLayout>
      <Helmet>
        <title>{guild?.name} | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Premium banner */}
      {premium && (
        <div className="mb-4 flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/15 via-yellow-400/10 to-amber-500/15 border border-amber-400/30 shadow-[0_0_30px_rgba(251,191,36,0.08)]">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-yellow-300 flex items-center justify-center shrink-0">
            <Star className="h-4 w-4 text-black" />
          </div>
          <div>
            <p className="text-sm font-bold text-amber-300">Premium Active</p>
            <p className="text-[11px] text-amber-400/70">You have access to all premium features for this server</p>
          </div>
          <span className="ml-auto text-[10px] px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-bold">⭐ PREMIUM</span>
        </div>
      )}

      {/* ── Antinuke Status Strip ─────────────────────────────────────────── */}
      <div className="mb-4 flex items-center gap-2 flex-wrap">
        {/* Antinuke status */}
        {securityStatus?.antinuke !== null && securityStatus ? (
          <a
            href={`/dashboard/server/${guildId}/antinuke`}
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border transition hover:opacity-80 ${
              securityStatus.antinuke
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-red-500/10 text-red-400 border-red-500/20"
            }`}
          >
            <Shield className="h-3 w-3" />
            Antinuke: {securityStatus.antinuke ? "Active" : "Disabled"}
          </a>
        ) : (
          <div className="h-6 w-28 rounded-full bg-white/5 animate-pulse" />
        )}

        {securityStatus?.automod !== null && securityStatus ? (
          <a
            href={`/dashboard/server/${guildId}/automod`}
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border transition hover:opacity-80 ${
              securityStatus.automod
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-red-500/10 text-red-400 border-red-500/20"
            }`}
          >
            <Bot className="h-3 w-3" />
            AutoMod: {securityStatus.automod ? "Active" : "Disabled"}
          </a>
        ) : (
          <div className="h-6 w-28 rounded-full bg-white/5 animate-pulse" />
        )}

        {/* Protection Mode */}
        {securityStatus && securityStatus.mode !== null && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border bg-white/[0.03] text-gray-400 border-white/[0.07]">
            {["Strict", "Production", "Limit System"][securityStatus.mode] ?? "Unknown"} Mode
          </span>
        )}

        {/* Premium badge */}
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
          premium
            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
            : "bg-white/[0.03] text-gray-500 border-white/[0.07]"
        }`}>
          <Star className="h-3 w-3" />
          {premium ? "Premium" : "Free Plan"}
        </span>

        {/* Prefix */}
      </div>

      {/* ── Security Score ─────────────────────────────────────────────────── */}
      <Card className="mb-4 overflow-hidden border-white/[0.08] bg-gradient-to-br from-branding-purple/[0.1] via-white/[0.02] to-emerald-500/[0.04]">
            <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(280px,0.9fr)] md:items-center">
              <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-branding-purple" />
                <h2 className="text-sm font-semibold text-white">Server security score</h2>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10px] text-gray-400">
                  Protection setup
                </span>
              </div>
              <p className="shrink-0 text-lg font-bold text-white" aria-live="polite">
                {securityScore === null ? "-" : securityScore}
                <span className="ml-1 text-[10px] font-medium text-gray-500">/100</span>
              </p>
            </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-400">
                  {securityScore === null
                    ? "One or more protection statuses are unavailable right now."
                    : securityScore === 100
                      ? "Antinuke, AutoMod, and Word Blacklist are all active."
                      : "Enable Antinuke, AutoMod, and Word Blacklist to improve protection against server attacks, harmful messages, and blocked terms."}
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]" role="progressbar" aria-valuenow={securityScore ?? 0} aria-valuemin={0} aria-valuemax={100} aria-valuetext={securityScore === null ? "Unavailable" : `${securityScore} out of 100`} aria-label="Server security score">
                  <div
                    className={`h-full rounded-full transition-all ${securityScore === 100 ? "bg-emerald-400" : "bg-branding-purple"}`}
                    style={{ width: `${securityScore ?? 0}%` }}
                  />
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { label: "Antinuke", enabled: securityStatus?.antinuke ?? null, href: `/dashboard/server/${guildId}/antinuke`, icon: Shield },
                  { label: "AutoMod", enabled: securityStatus?.automod ?? null, href: `/dashboard/server/${guildId}/automod`, icon: Bot },
                  { label: "Word Blacklist", enabled: securityStatus?.wordBlacklist ?? null, href: `/dashboard/server/${guildId}/word-blacklist`, icon: Ban },
                ].map(({ label, enabled, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-black/10 px-3 py-2.5 transition hover:border-branding-purple/30 hover:bg-white/[0.03]"
                  >
                    <Icon className={`h-4 w-4 ${enabled ? "text-emerald-400" : "text-amber-300"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-white">{label}</span>
                      <span className={`block text-[10px] ${enabled ? "text-emerald-300" : "text-amber-300"}`}>
                        {enabled === null ? "Status unavailable" : enabled ? "Protection active" : "Enable protection"}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-gray-500" />
                  </a>
                ))}
              </div>
            </div>
      </Card>

      {/* ── Bot Status ─────────────────────────────────────────────────────── */}
      <Card className="p-4 sm:p-5 mb-4 bg-gradient-to-br from-white/[0.03] to-transparent border-white/[0.07]">
        <div className="flex items-center gap-2 mb-4">
          <Wifi className="h-4 w-4 text-emerald-400" />
          <h2 className="font-semibold text-white text-sm">Live Bot Status</h2>
          <span className="ml-auto text-[10px] text-gray-600">refreshes every 30s</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: "WebSocket",
              icon: Zap,
              value: <LatencyBadge ms={botStats?.ws_latency ?? null} />,
              color: "text-blue-400",
              bg: "from-blue-500/10",
            },
            {
              label: "Redis Cache",
              icon: Database,
              value: (
                <div className="flex items-center gap-1.5">
                  <StatusDot online={botStats?.redis_status === "online"} />
                  <LatencyBadge ms={botStats?.redis_latency ?? null} />
                </div>
              ),
              color: "text-purple-400",
              bg: "from-purple-500/10",
            },
            {
              label: "Servers",
              icon: Server,
              value: <span className="text-[11px] font-bold text-white">{botStats?.server_count ?? "–"}</span>,
              color: "text-pink-400",
              bg: "from-pink-500/10",
            },
            {
              label: "Uptime",
              icon: Clock,
              value: <span className="text-[11px] font-bold text-emerald-400">{uptimeText ?? "–"}</span>,
              color: "text-emerald-400",
              bg: "from-emerald-500/10",
            },
          ].map((s) => (
            <div
              key={s.label}
              className={`flex flex-col gap-2 p-3 rounded-xl bg-gradient-to-br ${s.bg} to-transparent border border-white/[0.05]`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-gray-500">{s.label}</span>
                <s.icon className={`h-3.5 w-3.5 ${s.color}`} />
              </div>
              {botStats === null ? <Skeleton className="h-4 w-14" /> : s.value}
            </div>
          ))}
        </div>
      </Card>

      {/* ── Bot Identity ─────────────────────────────────────────────────── */}
      {guildId && <BotIdentitySection guildId={guildId} owner={guild?.owner ?? false} />}

      {/* ── Server Stats ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 mb-4">
        {[
          { label: "Members", value: stats?.memberCount, icon: Users, color: "text-branding-purple", glow: "shadow-[0_0_15px_rgba(139,92,246,0.15)]" },
          { label: "Online", value: stats?.onlineCount, icon: Zap, color: "text-emerald-400", glow: "" },
          { label: "Channels", value: stats?.channelCount, icon: Hash, color: "text-blue-400", glow: "" },
          { label: "Roles", value: stats?.roleCount, icon: AtSign, color: "text-pink-400", glow: "" },
          {
            label: "Boost Tier",
            value: stats?.boostLevel != null ? `Lvl ${stats.boostLevel}` : null,
            icon: Sparkles,
            color: "text-amber-400",
            glow: "",
          },
        ].map((s) => (
          <Card key={s.label} className={`p-3 bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.04] transition ${s.glow}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase tracking-wider text-gray-600">{s.label}</span>
              <s.icon className={`h-3.5 w-3.5 ${s.color}`} />
            </div>
            {s.value === null || s.value === undefined ? (
              <Skeleton className="h-5 w-12" />
            ) : (
              <p className="text-xl font-bold text-white">{s.value}</p>
            )}
          </Card>
        ))}
      </div>

      {/* ── Danger Lists ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <DangerList
          title="Admins"
          icon={Shield}
          items={admins.map((m) => ({ id: m.id, label: m.displayName, sub: m.topRole }))}
          accent="text-branding-purple"
        />
        <DangerList
          title="Members above Bravers"
          icon={Crown}
          items={dangerousMembers.slice(0, 5).map((m) => ({ id: m.id, label: m.displayName, sub: `Rank ${m.rank}` }))}
          accent="text-amber-400"
        />
        <DangerList
          title="Channels with elevated perms"
          icon={Hash}
          items={dangerousChannels.map((c) => ({ id: c.id, label: `#${c.name}`, sub: "Elevated perms" }))}
          accent="text-blue-400"
        />
        <DangerList
          title="Roles with elevated perms"
          icon={AtSign}
          items={dangerousRoles.map((r) => ({ id: r.id, label: r.name, sub: `${r.memberCount} members` }))}
          accent="text-pink-400"
        />
      </div>
    </ServerLayout>
  );
}
