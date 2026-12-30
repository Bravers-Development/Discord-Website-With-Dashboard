import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Repeat2, Users, Bot, Save, RotateCcw, Loader2, CheckCircle2, X, ShieldCheck, AlertTriangle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import ServerLayout from "../ServerLayout";
import { dashApi } from "../api";
import { DashboardLoading, DashboardError } from "../DashboardStates";
import { BOT_API_ENABLED, hasDangerousPermission } from "../config";
import { useGuild } from "../hooks";
import type { AutoroleConfig, ServerRole } from "../types";

function RoleMultiSelect({
  label, desc, icon: Icon, color, roles, selected, onToggle, owner, actorTopRolePosition,
}: {
  label: string; desc: string; icon: React.ComponentType<{ className?: string }>;
  color: string; roles: ServerRole[]; selected: string[]; onToggle: (id: string) => void;
  owner: boolean; actorTopRolePosition: number | null;
}) {
  const available = roles.filter((role) =>
    role.name !== "@everyone" &&
    !role.dangerous &&
    !hasDangerousPermission(role.permissions) &&
    (owner || (actorTopRolePosition !== null && role.position < actorTopRolePosition))
  );
  return (
    <Card className="p-4 bg-white/[0.02] border-white/5">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`h-4 w-4 ${color}`} />
        <h3 className="text-sm font-semibold text-white">{label}</h3>
        <span className="ml-auto text-[10px] text-gray-500">{selected.length}/10</span>
      </div>
      <p className="text-xs text-gray-500 mb-3">{desc}</p>

      {/* Selected pills */}
      <div className="flex flex-wrap gap-1.5 mb-3 min-h-[28px]">
        {selected.length === 0 ? (
          <span className="text-xs text-gray-600">No roles selected</span>
        ) : selected.map((id) => {
          const role = roles.find((r) => r.id === id);
          return (
            <span key={id} className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-200`}>
              @{role?.name ?? id}
              <button onClick={() => onToggle(id)} className="hover:text-red-400 transition">
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          );
        })}
      </div>

      {/* Role picker */}
      <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
        {available.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-3">No manageable roles found</p>
        ) : available.map((r) => {
          const active = selected.includes(r.id);
          const atLimit = !active && selected.length >= 10;
          return (
            <button
              key={r.id}
              onClick={() => !atLimit && onToggle(r.id)}
              disabled={atLimit}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition text-left ${
                active ? "bg-branding-purple/15 border border-branding-purple/40 text-branding-purple"
                : atLimit ? "opacity-40 cursor-not-allowed text-gray-500 border border-transparent"
                : "text-gray-300 hover:bg-white/5 border border-transparent"
              }`}
            >
              <span>@{r.name}</span>
              {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[10px] text-gray-600">
        Dangerous-permission roles are always blocked. Non-owners can assign only roles below their highest role; server owners bypass hierarchy.
      </p>
    </Card>
  );
}

export default function AutoRole() {
  const { guildId } = useParams<{ guildId: string }>();
  const guild = useGuild(guildId);
  const { user } = useAuth();
  const [config, setConfig] = useState<AutoroleConfig | null>(null);
  const [draft, setDraft] = useState<AutoroleConfig | null>(null);
  const [roles, setRoles] = useState<ServerRole[]>([]);
  const [actorTopRolePosition, setActorTopRolePosition] = useState<number | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const isDirty = JSON.stringify(config) !== JSON.stringify(draft);

  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true); setLoadError(false);
    Promise.all([dashApi.getAutorole(guildId), dashApi.getGuildRoles(guildId)])
      .then(async ([cfg, guildRoles]) => {
        if (!active) return;
        let topRolePosition: number | null = null;
        if (!guild?.owner) {
          if (!user?.id) throw new Error("Could not identify your dashboard account.");
          const members = await dashApi.getGuildMembers(guildId);
          if (!active) return;
          const actor = members.find((member) => member.id === user.id);
          const rank = Number(actor?.rank);
          if (!Number.isFinite(rank)) {
            throw new Error("Could not verify your highest server role. Refresh and try again.");
          }
          topRolePosition = rank;
        }
        setConfig(cfg); setDraft(structuredClone(cfg));
        setRoles(guildRoles);
        setActorTopRolePosition(topRolePosition);
        setEnabled(cfg.humans.length > 0 || cfg.bots.length > 0);
      })
      .catch(() => active && setLoadError(true))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [guildId, reloadKey, guild?.owner, user?.id]);

  const handleSave = useCallback(async () => {
    if (!guildId || !draft) return;
    setSaving(true); setSaved(false); setSaveError("");
    try {
      const chosenRoles = [...draft.humans, ...draft.bots];
      const invalidRoles = enabled && chosenRoles.some((id) => {
        const role = roles.find((item) => item.id === id);
        return !role ||
          role.name === "@everyone" ||
          role.dangerous ||
          hasDangerousPermission(role.permissions) ||
          (!guild?.owner && (actorTopRolePosition === null || role.position >= actorTopRolePosition));
      });
      if (invalidRoles) {
        setSaveError("Remove roles with dangerous permissions or roles that are not below your highest role.");
        setSaving(false);
        return;
      }
      const savedConfig = enabled ? draft : { humans: [], bots: [] };
      await dashApi.saveAutorole(guildId, savedConfig);
      setConfig(structuredClone(savedConfig));
      setDraft(structuredClone(savedConfig));
      setSaved(true); setTimeout(() => setSaved(false), 3000);
    } catch (error: unknown) {
      setSaveError(error instanceof Error ? error.message : "Failed to save. Please try again.");
    }
    finally { setSaving(false); }
  }, [guildId, draft, enabled, roles, guild?.owner, actorTopRolePosition]);

  const toggle = (field: "humans" | "bots", id: string) => {
    if (!draft) return;
    const set = new Set(draft[field]);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setDraft({ ...draft, [field]: [...set] });
  };

  if (loading) return <ServerLayout><DashboardLoading label="Loading AutoRole…" /></ServerLayout>;
  if (loadError || !draft) return <ServerLayout><DashboardError kind={BOT_API_ENABLED ? "error" : "offline"} onRetry={() => setReloadKey(k => k + 1)} /></ServerLayout>;

  return (
    <ServerLayout>
      <Helmet><title>AutoRole | Bravers Dashboard</title><meta name="robots" content="noindex, nofollow" /></Helmet>

      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Repeat2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AutoRole</h1>
            <p className="text-xs text-gray-400">Automatically assign roles when members or bots join</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Enabled</span>
          <Switch id="autorole-enabled" checked={enabled} onCheckedChange={setEnabled} />
        </div>
      </div>

      {isDirty && (
        <div className="mb-4 flex items-center justify-between px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
          <p className="text-xs text-amber-300">⚠ Unsaved changes</p>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setDraft(config ? structuredClone(config) : null)} className="text-xs text-gray-400 h-7">
              <RotateCcw className="h-3 w-3 mr-1" /> Discard
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving} className="h-7 bg-branding-purple hover:bg-branding-purple/90 text-xs">
              {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Save className="h-3 w-3 mr-1" />}
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      )}

      {saved && (
        <div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <p className="text-xs text-emerald-300">Saved! Changes are live.</p>
        </div>
      )}

      {saveError && (
        <div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <p className="text-xs text-red-300">{saveError}</p>
        </div>
      )}

      {!enabled && isDirty && (
        <div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <p className="text-xs text-red-300">
            Saving with AutoRole disabled will <strong>permanently clear</strong> all configured roles.
          </p>
        </div>
      )}

      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 ${!enabled ? "opacity-50 pointer-events-none" : ""}`}>
        <RoleMultiSelect
          label="Human Members" desc="Roles assigned when a new human joins the server" icon={Users} color="text-emerald-400"
          roles={roles} selected={draft.humans} onToggle={(id) => toggle("humans", id)}
          owner={!!guild?.owner} actorTopRolePosition={actorTopRolePosition}
        />
        <RoleMultiSelect
          label="Bot Accounts" desc="Roles assigned when a new bot is added to the server" icon={Bot} color="text-blue-400"
          roles={roles} selected={draft.bots} onToggle={(id) => toggle("bots", id)}
          owner={!!guild?.owner} actorTopRolePosition={actorTopRolePosition}
        />
      </div>

      {!enabled && (
        <Card className="p-4 mb-4 bg-white/[0.02] border-white/5 text-center">
          <p className="text-xs text-gray-500">AutoRole is disabled. Toggle the switch above to enable it.</p>
        </Card>
      )}

      <div className="flex justify-end gap-2">
        {saved && <span className="text-xs text-emerald-400 flex items-center gap-1 self-center"><CheckCircle2 className="h-3.5 w-3.5" /> Saved!</span>}
        <Button onClick={handleSave} disabled={saving || !isDirty} className="bg-branding-purple hover:bg-branding-purple/90">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
          {saving ? "Saving…" : "Save AutoRole"}
        </Button>
      </div>
    </ServerLayout>
  );
}
