import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bot,
  Hash,
  AtSign,
  Bell,
  Users,
  Save,
  RotateCcw,
  CheckCircle2,
  Loader2,
  X,
  ShieldBan,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import ServerLayout from "../ServerLayout";
import { dashApi, getBotApiErrorMessage } from "../api";
import { DashboardLoading, DashboardError } from "../DashboardStates";
import { BOT_API_ENABLED } from "../config";
import type { AutomodConfig, AutomodEvent, AutomodPunishment, ServerChannel, ServerMember, ServerRole } from "../types";
import { AUTOMOD_EVENTS } from "../types";

const PUNISHMENTS: AutomodPunishment[] = ["Mute", "Kick", "Ban"];
const RAID_PUNISHMENTS: AutomodPunishment[] = ["Delete", "Alert"];

const DEFAULT_PUNISHMENTS: Record<AutomodEvent, AutomodPunishment> = {
  "Anti spam": "Mute",
  "Anti link": "Mute",
  "Anti invites": "Mute",
  "Anti caps": "Mute",
  "Anti emoji spam": "Mute",
  "Anti mass mention": "Mute",
  "Anti NSFW link": "Mute",
  "Anti Raid": "Delete",
};

const PUNISHMENT_LABELS: Record<AutomodPunishment, string> = {
  Mute: "Mute",
  Kick: "Kick",
  Ban: "Ban",
  Delete: "Delete webhooks instantly",
  Alert: "Notify admins only",
};

const PUNISHMENT_COLORS: Record<AutomodPunishment, string> = {
  Mute: "text-blue-400",
  Kick: "text-orange-400",
  Ban: "text-red-400",
  Delete: "text-red-400",
  Alert: "text-amber-400",
};

function normalizePunishments(punishments: AutomodConfig["punishments"]): AutomodConfig["punishments"] {
  const normalized: AutomodConfig["punishments"] = {};
  for (const event of AUTOMOD_EVENTS) {
    const value: unknown = punishments[event];
    if (value === undefined) continue;

    if (event === "Anti Raid") {
      normalized[event] = RAID_PUNISHMENTS.find((punishment) => punishment === value) ?? "Delete";
    } else {
      normalized[event] = PUNISHMENTS.find((punishment) => punishment === value) ?? "Mute";
    }
  }
  return normalized;
}

const EVENT_ICONS: Record<string, string> = {
  "Anti spam": "💬",
  "Anti link": "🔗",
  "Anti invites": "📨",
  "Anti caps": "🔠",
  "Anti emoji spam": "😄",
  "Anti mass mention": "📢",
  "Anti NSFW link": "🔞",
  "Anti Raid": "🛡️",
};

const EVENT_DESC: Record<string, string> = {
  "Anti spam": "Punish members who send too many messages in quick succession",
  "Anti link": "Block unauthorized external links",
  "Anti invites": "Block Discord invite links from being posted",
  "Anti caps": "Punish messages that are mostly CAPS LOCK",
  "Anti emoji spam": "Punish messages with excessive emojis",
  "Anti mass mention": "Punish members who mass-mention users or roles",
  "Anti NSFW link": "Block messages containing NSFW/adult content links (uses Discord AutoMod)",
  "Anti Raid": "Choose whether to delete suspicious webhooks instantly or notify admins only. The current bot handler does not punish the webhook creator.",
};

function MultiSelectPill({
  items,
  selected,
  onToggle,
  getLabel,
  placeholder,
}: {
  items: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  getLabel: (id: string) => string;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <div
        className="min-h-[38px] flex flex-wrap gap-1.5 p-2 rounded-lg bg-white/[0.03] border border-white/10 cursor-pointer"
        onClick={() => setOpen((o) => !o)}
      >
        {selected.length === 0 ? (
          <span className="text-xs text-gray-500 self-center">{placeholder}</span>
        ) : (
          selected.map((id) => (
            <span
              key={id}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-branding-purple/20 text-branding-purple border border-branding-purple/30"
            >
              {getLabel(id)}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle(id);
                }}
                className="hover:text-white transition"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))
        )}
      </div>
      {open && items.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-[#0f0a1a] border border-white/10 rounded-lg shadow-2xl max-h-52 overflow-y-auto">
          {items.map((item) => {
            const active = selected.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => onToggle(item.id)}
                className={`flex items-center justify-between px-3 py-2 cursor-pointer text-xs transition ${
                  active ? "bg-branding-purple/10 text-branding-purple" : "text-gray-300 hover:bg-white/5"
                }`}
              >
                <span>{item.name}</span>
                {active && <CheckCircle2 className="h-3.5 w-3.5" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Automod() {
  const { guildId } = useParams<{ guildId: string }>();

  const [config, setConfig] = useState<AutomodConfig | null>(null);
  const [draft, setDraft] = useState<AutomodConfig | null>(null);
  const [channels, setChannels] = useState<ServerChannel[]>([]);
  const [members, setMembers] = useState<ServerMember[]>([]);
  const [roles, setRoles] = useState<ServerRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [membersLoadError, setMembersLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [setupStep, setSetupStep] = useState<0 | 1>(0);

  const isDirty = JSON.stringify(config) !== JSON.stringify(draft);

  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true);
    setLoadError(false);
    setMembersLoadError("");

    Promise.all([
      dashApi.getAutomod(guildId),
      dashApi.getChannels(guildId).catch(() => []),
      dashApi.getRoles(guildId).catch(() => []),
      dashApi.getMembers(guildId).catch((error: unknown) => {
        if (active) setMembersLoadError(getBotApiErrorMessage(error, "Could not load server members."));
        return [];
      }),
    ])
      .then(([cfg, ch, r, m]) => {
        if (!active) return;
        setConfig(cfg);
        setDraft({
          ...structuredClone(cfg),
          punishments: normalizePunishments(cfg.punishments),
          bypassedUsers: cfg.bypassedUsers ?? [],
        });
        setChannels(ch as ServerChannel[]);
        setRoles(r as ServerRole[]);
        setMembers(m as ServerMember[]);
      })
      .catch(() => active && setLoadError(true))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [guildId, reloadKey]);

  const handleSave = useCallback(async () => {
    if (!guildId || !draft) return;
    setSaving(true);
    setSaved(false);
    setSaveError("");
    try {
      await dashApi.saveAutomod(guildId, draft);
      setConfig(structuredClone(draft));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error: unknown) {
      setSaveError(getBotApiErrorMessage(error, "Failed to save AutoMod settings."));
    } finally {
      setSaving(false);
    }
  }, [guildId, draft]);

  const handleDiscard = () => setDraft(config ? structuredClone(config) : null);

  const startSetup = () => {
    if (!draft) return;
    setDraft({
      ...draft,
      punishments: { ...DEFAULT_PUNISHMENTS, ...draft.punishments },
    });
    setSetupStep(1);
  };

  const handleEnable = useCallback(async () => {
    if (!guildId || !draft) return;
    const enabledConfig = { ...draft, enabled: true };
    setSaving(true);
    setSaveError("");
    try {
      await dashApi.saveAutomod(guildId, enabledConfig);
      const savedConfig = structuredClone(enabledConfig);
      setConfig(savedConfig);
      setDraft(savedConfig);
      setSetupStep(0);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error: unknown) {
      setSaveError(getBotApiErrorMessage(error, "Failed to enable AutoMod."));
    } finally {
      setSaving(false);
    }
  }, [guildId, draft]);

  const setPunishment = (event: AutomodEvent, punishment: AutomodPunishment | "none") => {
    if (!draft) return;
    const punishments = { ...draft.punishments };
    if (punishment === "none") {
      delete punishments[event as keyof typeof punishments];
    } else {
      (punishments as Record<string, string>)[event] = punishment;
    }
    setDraft({ ...draft, punishments });
  };

  const toggleChannel = (id: string) => {
    if (!draft) return;
    const set = new Set(draft.ignoredChannels);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setDraft({ ...draft, ignoredChannels: [...set] });
  };

  const toggleRole = (id: string) => {
    if (!draft) return;
    const set = new Set(draft.ignoredRoles);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setDraft({ ...draft, ignoredRoles: [...set] });
  };

  const toggleBypassedUser = (id: string) => {
    if (!draft) return;
    const set = new Set(draft.bypassedUsers ?? []);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setDraft({ ...draft, bypassedUsers: [...set] });
  };

  const textChannels = channels.filter((c) => c.type === 0);
  const nonAdminRoles = roles.filter((r) => !r.dangerous && r.name !== "@everyone");

  if (loading) {
    return (
      <ServerLayout>
        <Helmet>
          <title>AutoMod | Bravers Dashboard</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <DashboardLoading label="Loading AutoMod…" />
      </ServerLayout>
    );
  }

  if (loadError || !draft) {
    return (
      <ServerLayout>
        <Helmet>
          <title>AutoMod | Bravers Dashboard</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <DashboardError kind={BOT_API_ENABLED ? "error" : "offline"} onRetry={() => setReloadKey((k) => k + 1)} />
      </ServerLayout>
    );
  }

  return (
    <ServerLayout>
      <Helmet>
        <title>AutoMod | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-branding-purple to-indigo-600 flex items-center justify-center">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AutoMod</h1>
            <p className="text-xs text-gray-400">
              Automatically detect and respond to message rule violations
            </p>
          </div>
        </div>
        {config.enabled ? (
          <div className="flex items-center gap-2">
            <Label htmlFor="automod-enabled" className="text-xs text-gray-400">Enabled</Label>
            <Switch
              id="automod-enabled"
              checked={draft.enabled}
              onCheckedChange={(v) => setDraft({ ...draft, enabled: v })}
            />
          </div>
        ) : (
          <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
            Setup required
          </span>
        )}
      </div>

      {!config.enabled ? (
        <Card className="overflow-hidden border-white/[0.08] bg-gradient-to-br from-branding-purple/[0.12] via-white/[0.02] to-indigo-500/[0.06]">
          <div className="border-b border-white/[0.06] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-branding-purple/15 text-branding-purple">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-branding-purple">AutoMod setup</p>
                <h2 className="mt-1 text-lg font-bold text-white">
                  {setupStep === 0 ? "Add a safer layer to your server" : "Review your protection rules"}
                </h2>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-gray-500">
                  Step {setupStep === 0 ? "1" : "2"} of 2
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-400">
              {setupStep === 0
                ? "Choose the message rules you want Bravers to enforce. You can fine-tune punishments, exemptions, and logging any time after AutoMod is enabled."
                : "Recommended rules are preselected. Adjust each response now, then enable AutoMod to open the full settings editor."}
            </p>
          </div>

          {setupStep === 0 ? (
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex flex-wrap gap-2">
                {["Spam", "Links", "Invites", "Mass mentions", "Raid activity"].map((item) => (
                  <span key={item} className="rounded-full border border-white/[0.08] bg-black/10 px-2.5 py-1 text-[11px] text-gray-300">
                    {item}
                  </span>
                ))}
              </div>
              <Button onClick={startSetup} className="shrink-0 bg-branding-purple text-white hover:bg-branding-purple/90">
                Start setup <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
                {AUTOMOD_EVENTS.map((event) => {
                  const current = (draft.punishments as Record<string, string>)[event] || "none";
                  const availablePunishments = event === "Anti Raid"
                    ? RAID_PUNISHMENTS
                    : PUNISHMENTS;
                  return (
                    <div key={event} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-black/10 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">{EVENT_ICONS[event]} {event}</p>
                        <p className="mt-0.5 line-clamp-2 text-[10px] text-gray-500">{EVENT_DESC[event]}</p>
                      </div>
                      <Select
                        value={current}
                        onValueChange={(value) => setPunishment(event, value as AutomodPunishment | "none")}
                      >
                        <SelectTrigger aria-label={`${event} punishment`} className="h-8 w-28 shrink-0 border-white/10 bg-branding-dark/60 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Off</SelectItem>
                          {availablePunishments.map((punishment) => (
                            <SelectItem key={punishment} value={punishment}>{PUNISHMENT_LABELS[punishment]}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <Button variant="ghost" onClick={() => setSetupStep(0)} disabled={saving} className="text-gray-400 hover:text-white">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={handleEnable} disabled={saving} className="bg-emerald-600 text-white hover:bg-emerald-500">
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                  {saving ? "Enabling…" : "Enable AutoMod"}
                </Button>
              </div>
            </>
          )}
          {saveError && (
            <p role="alert" className="mx-5 mb-5 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs text-red-300 sm:mx-6">
              {saveError}
            </p>
          )}
        </Card>
      ) : (
      <>
      {/* Unsaved changes bar */}
      {isDirty && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
          <p className="text-xs text-amber-300">⚠ You have unsaved changes</p>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={handleDiscard} className="text-xs text-gray-400 hover:text-white h-7">
              <RotateCcw className="h-3 w-3 mr-1" /> Discard
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={saving}
              className="h-7 bg-branding-purple hover:bg-branding-purple/90 text-xs"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Save className="h-3 w-3 mr-1" />}
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      )}

      {saved && (
        <div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <p className="text-xs text-emerald-300">Saved! Changes are live on your server.</p>
        </div>
      )}

      {saveError && (
        <div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <p className="text-xs text-red-300">{saveError}</p>
        </div>
      )}

      {/* Events & Punishments */}
      <Card className="p-4 sm:p-5 mb-4 bg-white/[0.02] border-white/5">
        <h2 className="text-sm font-semibold text-white mb-1">Event Punishments</h2>
        <p className="text-xs text-gray-500 mb-4">
          Choose what happens when each rule is broken. Leave as "Off" to disable that check.
        </p>
        <div className="space-y-2">
          {AUTOMOD_EVENTS.map((event) => {
            const current = (draft.punishments as Record<string, string>)[event] || "none";
            const availablePunishments = event === "Anti Raid"
              ? RAID_PUNISHMENTS
              : PUNISHMENTS;
            return (
              <div
                key={event}
                className={`grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-3 items-start p-3 rounded-xl bg-white/[0.02] border border-white/5 ${
                  current !== "none" ? "border-l-2 border-l-branding-purple/70" : ""
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base">{EVENT_ICONS[event]}</span>
                    <span className="text-sm font-medium text-white">{event}</span>
                    {current !== "none" && (
                      <span className={`text-[10px] font-bold ${PUNISHMENT_COLORS[current as AutomodPunishment]}`}>
                        → {PUNISHMENT_LABELS[current as AutomodPunishment] ?? current}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5 pl-6">{EVENT_DESC[event]}</p>
                </div>
                <Select
                  value={current}
                  onValueChange={(v) => setPunishment(event, v as AutomodPunishment | "none")}
                >
                  <SelectTrigger className="bg-branding-dark/60 border-white/10 text-xs h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Off</SelectItem>
                    {availablePunishments.map((p) => (
                      <SelectItem key={p} value={p}>
                        {PUNISHMENT_LABELS[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Log Channel */}
      <Card className="p-4 sm:p-5 mb-4 bg-white/[0.02] border-white/5">
        <div className="flex items-center gap-2 mb-3">
          <Bell className="h-4 w-4 text-branding-purple" />
          <h2 className="text-sm font-semibold text-white">Log Channel</h2>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          AutoMod violations will be posted here. Leave blank to disable logging.
        </p>
        <Select
          value={draft.logChannelId ?? "none"}
          onValueChange={(v) => setDraft({ ...draft, logChannelId: v === "none" ? null : v })}
        >
          <SelectTrigger className="bg-branding-dark/60 border-white/10 text-xs">
            <SelectValue placeholder="Select a channel…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {textChannels.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                # {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Card>

      {/* Ignored Channels & Roles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <Card className="p-4 sm:p-5 bg-white/[0.02] border-white/5">
          <div className="flex items-center gap-2 mb-3">
            <Hash className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Ignored Channels</h2>
          </div>
          <p className="text-xs text-gray-500 mb-3">AutoMod won't apply in these channels.</p>
          <MultiSelectPill
            items={textChannels.map((c) => ({ id: c.id, name: `# ${c.name}` }))}
            selected={draft.ignoredChannels}
            onToggle={toggleChannel}
            getLabel={(id) => `#${channels.find((c) => c.id === id)?.name ?? id}`}
            placeholder="Click to select channels…"
          />
        </Card>

        <Card className="p-4 sm:p-5 bg-white/[0.02] border-white/5">
          <div className="flex items-center gap-2 mb-3">
            <AtSign className="h-4 w-4 text-pink-400" />
            <h2 className="text-sm font-semibold text-white">Ignored Roles</h2>
          </div>
          <p className="text-xs text-gray-500 mb-3">Members with these roles are exempt from AutoMod.</p>
          <MultiSelectPill
            items={nonAdminRoles.map((r) => ({ id: r.id, name: r.name }))}
            selected={draft.ignoredRoles}
            onToggle={toggleRole}
            getLabel={(id) => roles.find((r) => r.id === id)?.name ?? id}
            placeholder="Click to select roles…"
          />
        </Card>
      </div>

      <Card className="p-4 sm:p-5 mb-4 bg-white/[0.02] border-white/5">
        <div className="flex items-center gap-2 mb-3">
          <Users className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-white">Bypassed Users</h2>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          These users are completely exempt from AutoMod enforcement.
        </p>
        <MultiSelectPill
          items={members.filter((member) => !member.isBot).map((member) => ({
            id: member.id,
            name: member.displayName || member.username,
          }))}
          selected={draft.bypassedUsers ?? []}
          onToggle={toggleBypassedUser}
          getLabel={(id) => {
            const member = members.find((candidate) => candidate.id === id);
            return member?.displayName || member?.username || id;
          }}
          placeholder="Click to select users…"
        />
        {membersLoadError && (
          <p role="alert" className="mt-2 text-xs text-amber-300">
            {membersLoadError} Reload this page to try again.
          </p>
        )}
      </Card>

      {/* Save footer */}
      <div className="flex justify-end gap-2 mt-2">
        {saved && (
          <span className="text-xs text-emerald-400 flex items-center gap-1 self-center">
            <CheckCircle2 className="h-3.5 w-3.5" /> Saved!
          </span>
        )}
        <Button variant="ghost" onClick={handleDiscard} disabled={!isDirty || saving} className="text-xs text-gray-400 hover:text-white">
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" /> Discard
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving || !isDirty}
          className="bg-branding-purple hover:bg-branding-purple/90"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldBan className="h-4 w-4 mr-2" />}
          {saving ? "Saving…" : "Save AutoMod"}
        </Button>
      </div>
      </>
      )}
    </ServerLayout>
  );
}
