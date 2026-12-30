import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Crown, Plus, Trash2, Loader2, RotateCcw, Save, AlertTriangle,
  Shield, Star, UserCheck, Users, Heart, LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import ServerLayout from "../ServerLayout";
import { dashApi } from "../api";
import { DashboardLoading, DashboardError } from "../DashboardStates";
import { BOT_API_ENABLED } from "../config";
import { getBotApiErrorMessage } from "../api";
import { useGuild, useGuildAccess } from "../hooks";
import type { CustomRolesConfig, ServerRole } from "../types";

const MAIN_SLOTS = [
  { key: "staff", label: "Staff", icon: Shield, color: "text-blue-400" },
  { key: "girl", label: "Girl", icon: Star, color: "text-pink-400" },
  { key: "vip", label: "VIP", icon: Crown, color: "text-amber-400" },
  { key: "guest", label: "Guest", icon: UserCheck, color: "text-green-400" },
  { key: "frnd", label: "Friend", icon: Heart, color: "text-rose-400" },
] as const;

function RoleSelect({
  roles, value, onChange, placeholder, disabled = false, owner, actorTopRolePosition,
}: {
  roles: ServerRole[];
  value: string | null;
  onChange: (v: string | null) => void;
  placeholder: string;
  disabled?: boolean;
  owner: boolean;
  actorTopRolePosition: number | null;
}) {
  return (
    <Select value={value ?? "none"} onValueChange={(v) => onChange(v === "none" ? null : v)}>
      <SelectTrigger disabled={disabled} className="bg-branding-dark/60 border-white/10 text-xs h-9">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none"><span className="text-gray-500">Not Configured</span></SelectItem>
        {roles.filter((role) => role.name !== "@everyone").map((role) => (
          <SelectItem
            key={role.id}
            value={role.id}
            disabled={!owner && (actorTopRolePosition === null || role.position >= actorTopRolePosition)}
          >
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: role.color ? `#${role.color.toString(16).padStart(6, "0")}` : "#6b7280" }}
              />
              @{role.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function CustomRoles() {
  const { guildId } = useParams<{ guildId: string }>();
  const guild = useGuild(guildId);
  const { access } = useGuildAccess(guildId);
  const { user } = useAuth();

  const [config, setConfig] = useState<CustomRolesConfig | null>(null);
  const [draft, setDraft] = useState<CustomRolesConfig | null>(null);
  const [roles, setRoles] = useState<ServerRole[]>([]);
  const [actorTopRolePosition, setActorTopRolePosition] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState<"required" | "main" | null>(null);
  const [newName, setNewName] = useState("");
  const [newRoleId, setNewRoleId] = useState<string | null>(null);
  const [addError, setAddError] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const isAdmin = Boolean(access?.isAdmin);
  const isOwner = Boolean(guild?.owner);
  const isMainDirty = JSON.stringify(config?.mainRoles) !== JSON.stringify(draft?.mainRoles);
  const isRequiredDirty = config?.reqRoleId !== draft?.reqRoleId;
  const maxCustom = draft?.maxCustom ?? 6;

  useEffect(() => {
    if (!guildId || !isAdmin) return;
    let active = true;
    setLoading(true); setLoadError(false);
    Promise.all([dashApi.getCustomRolesConfig(guildId), dashApi.getRoles(guildId)])
      .then(async ([cfg, r]) => {
        if (!active) return;
        let topRolePosition: number | null = null;
        if (!isOwner) {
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
        setRoles(r);
        setActorTopRolePosition(topRolePosition);
      })
      .catch(() => active && setLoadError(true))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [guildId, isAdmin, isOwner, reloadKey, user?.id]);

  const canManageRole = useCallback((roleId: string) => {
    const role = roles.find((item) => item.id === roleId);
    if (!role) return false;
    return isOwner || (actorTopRolePosition !== null && role.position < actorTopRolePosition);
  }, [roles, isOwner, actorTopRolePosition]);

  const saveRoleSettings = useCallback(async (
    values: CustomRolesConfig,
    section: "required" | "main",
  ) => {
    if (!guildId || !isAdmin) return;
    setSaving(section);
    try {
      const selectedRoleIds = [
        ...Object.values(values.mainRoles).filter((roleId): roleId is string =>
          typeof roleId === "string" && roleId.length > 0
        ),
        ...(values.reqRoleId ? [values.reqRoleId] : []),
      ];
      if (selectedRoleIds.some((roleId) => !canManageRole(roleId))) {
        toast.error(isOwner
          ? "One or more selected roles no longer exist."
          : "Choose roles that exist and are below your highest server role.");
        return;
      }
      await dashApi.saveMainRoles(guildId, {
        mainRoles: {
          staff: values.mainRoles.staff ?? null,
          girl: values.mainRoles.girl ?? null,
          vip: values.mainRoles.vip ?? null,
          guest: values.mainRoles.guest ?? null,
          frnd: values.mainRoles.frnd ?? null,
        },
        reqRoleId: values.reqRoleId,
      });
      setConfig(structuredClone(values));
      setDraft(structuredClone(values));
      toast.success(section === "required" ? "Required role saved." : "Main role slots saved.");
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to save custom-role settings."));
    } finally {
      setSaving(null);
    }
  }, [guildId, isAdmin, canManageRole, isOwner]);

  const handleSaveRequiredRole = useCallback(() => {
    if (draft) void saveRoleSettings(draft, "required");
  }, [draft, saveRoleSettings]);

  const handleSaveMainRoles = useCallback(() => {
    if (draft) void saveRoleSettings(draft, "main");
  }, [draft, saveRoleSettings]);

  const handleResetRequiredRole = useCallback(() => {
    if (!draft || !isOwner) return;
    void saveRoleSettings({ ...draft, reqRoleId: null }, "required");
  }, [draft, isOwner, saveRoleSettings]);

  const handleAddCustom = useCallback(async () => {
    if (!guildId || !draft || !isAdmin) return;
    setAddError("");
    const name = newName.trim();
    if (!name) return setAddError("Name required");
    if (!/^[a-z0-9]+$/.test(name)) {
      return setAddError("Use lowercase letters and numbers only");
    }
    if (draft.customRoles.find((r) => r.name === name)) return setAddError("Name already exists");
    if (draft.customRoles.length >= maxCustom) return setAddError(`Max ${maxCustom} custom roles reached`);
    if (!newRoleId) return setAddError("Select a role");
    if (!canManageRole(newRoleId)) {
      return setAddError(isOwner
        ? "The selected role no longer exists."
        : "Choose a role below your highest server role.");
    }
    setAdding(true);
    try {
      await dashApi.createCustomRoleEntry(guildId, name, newRoleId);
      const updated = { ...draft, customRoles: [...draft.customRoles, { name, roleId: newRoleId }] };
      setConfig(updated); setDraft(structuredClone(updated));
      setNewName(""); setNewRoleId(null);
      toast.success(`?${name} command created.`);
    } catch (error: unknown) {
      const message = getBotApiErrorMessage(error, "Failed to add custom command.");
      setAddError(message);
      toast.error(message);
    } finally { setAdding(false); }
  }, [guildId, draft, isAdmin, newName, newRoleId, maxCustom, canManageRole, isOwner]);

  const handleDeleteCustom = useCallback(async (name: string) => {
    if (!guildId || !draft || !isAdmin) return;
    setDeleting(name);
    try {
      await dashApi.deleteCustomRoleEntry(guildId, name);
      const updated = { ...draft, customRoles: draft.customRoles.filter((r) => r.name !== name) };
      setConfig(updated); setDraft(structuredClone(updated));
      toast.success(`?${name} command deleted.`);
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to delete custom command."));
    } finally { setDeleting(null); }
  }, [guildId, draft, isAdmin]);

  const handleReset = useCallback(async () => {
    if (!guildId || !isOwner) return;
    setResetting(true);
    try {
      await dashApi.resetCustomRoles(guildId);
      setReloadKey((key) => key + 1);
      toast.success("All custom-role settings were reset.");
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to reset custom roles."));
    } finally { setResetting(false); }
  }, [guildId, isOwner]);

  if (!guild || !isAdmin) {
    return (
      <ServerLayout>
        <Card className="mx-auto mt-10 max-w-lg border-amber-500/20 bg-amber-500/[0.06] p-5">
          <div className="flex items-start gap-3">
            <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h1 className="text-sm font-semibold text-white">Administrator permission required</h1>
              <p className="mt-1 text-xs text-gray-400">You need Administrator or Manage Server permission to manage custom roles.</p>
            </div>
          </div>
        </Card>
      </ServerLayout>
    );
  }
  if (loading) return <ServerLayout><DashboardLoading label="Loading Custom Roles…" /></ServerLayout>;
  if (loadError || !draft) return <ServerLayout><DashboardError kind={BOT_API_ENABLED ? "error" : "offline"} onRetry={() => setReloadKey(k => k + 1)} /></ServerLayout>;

  return (
    <ServerLayout>
      <Helmet><title>Custom Roles | Bravers Dashboard</title><meta name="robots" content="noindex, nofollow" /></Helmet>

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center">
            <Crown className="h-5 w-5 text-black" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Custom Roles</h1>
            <p className="text-xs text-gray-400">Configure role assignment commands for your server</p>
          </div>
        </div>
      </div>

      {/* Required Role */}
      <Card className="p-4 sm:p-5 mb-4 bg-white/[0.02] border-white/5">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="h-4 w-4 text-branding-purple" />
          <h2 className="text-sm font-semibold text-white">Required Role</h2>
          <span className="text-[10px] text-gray-500 ml-1">- who can use role commands</span>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Users must have this role to use custom-role commands. Leave blank to require Manage Roles permission.
        </p>
        <RoleSelect
          roles={roles} value={draft.reqRoleId}
          onChange={(v) => setDraft({ ...draft, reqRoleId: v })}
          placeholder="Not Configured"
          disabled={!isAdmin}
          owner={isOwner} actorTopRolePosition={actorTopRolePosition}
        />
        <div className="mt-3 flex justify-end gap-2">
          {isOwner && (
            <Button
              variant="outline"
              onClick={handleResetRequiredRole}
              disabled={!draft.reqRoleId || saving !== null}
              className="border-red-500/30 text-red-300 hover:bg-red-500/10"
            >
              <RotateCcw className="mr-2 h-4 w-4" /> Reset Required Role
            </Button>
          )}
          <Button
            onClick={handleSaveRequiredRole}
            disabled={!isRequiredDirty || saving !== null}
            className="bg-branding-purple hover:bg-branding-purple/90"
          >
            {saving === "required" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Required Role
          </Button>
        </div>
      </Card>

      {/* Main Role Slots */}
      <Card className="p-4 sm:p-5 mb-4 bg-white/[0.02] border-white/5">
        <div className="flex items-center gap-2 mb-1">
          <Users className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">Main Role Slots</h2>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          These are the built-in role commands. Each command toggles its configured role on a mentioned member. The bot and the user must both be above the role and target member.
        </p>
        <p className="text-xs text-gray-500 mb-4">
          You can only configure roles below your highest role. The server owner bypasses this hierarchy limit.
        </p>
        {!MAIN_SLOTS.some(({ key }) => draft.mainRoles[key]) && (
          <div className="mb-4 rounded-lg border border-dashed border-white/10 px-3 py-3 text-center text-xs text-gray-500">
            Not Configured - choose a role for any slot below to get started.
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MAIN_SLOTS.map(({ key, label, icon: Icon, color }) => (
            <div key={key} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
              <div className="flex items-center gap-2">
                <Icon className={`h-3.5 w-3.5 ${color}`} />
                <span className="text-xs font-semibold text-white">{label}</span>
              </div>
              <RoleSelect
                roles={roles}
                value={(draft.mainRoles as Record<string, string | null>)[key] ?? null}
                onChange={(v) => setDraft({ ...draft, mainRoles: { ...draft.mainRoles, [key]: v } })}
                placeholder="Not Configured"
                disabled={!isAdmin}
                owner={isOwner} actorTopRolePosition={actorTopRolePosition}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-4 gap-2">
          <Button onClick={handleSaveMainRoles} disabled={!isMainDirty || saving !== null} className="bg-branding-purple hover:bg-branding-purple/90">
            {saving === "main" ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            {saving === "main" ? "Saving…" : "Save Main Roles"}
          </Button>
        </div>
      </Card>

      {/* Custom Roles */}
      <Card className="p-4 sm:p-5 bg-white/[0.02] border-white/5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-white">Custom Commands</h2>
            <span className="text-[10px] text-gray-500">{draft.customRoles.length}/{maxCustom}</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          Create commands like <code className="bg-white/5 px-1 rounded">?dj @member</code>. Names must contain lowercase letters and/or numbers. Commands toggle the role; users cannot target themselves (except the owner), and the role and target must be below both the user and bot. Commands are limited to 3 actions per 10 seconds per user.
        </p>

        {/* Existing custom roles */}
        <div className="space-y-2 mb-4">
          {draft.customRoles.length === 0 ? (
            <p className="text-xs text-gray-600 text-center py-4">No custom role commands yet.</p>
          ) : (
            draft.customRoles.map((r) => {
              const role = roles.find((x) => x.id === r.roleId);
              return (
                <div key={r.name} className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                  <div>
                    <span className="text-sm font-mono font-semibold text-branding-purple">?{r.name}</span>
                    <span className="ml-2 inline-flex items-center gap-1.5 text-xs text-gray-400">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: role?.color ? `#${role.color.toString(16).padStart(6, "0")}` : "#6b7280" }}
                      />
                      → @{role?.name ?? r.roleId ?? "Unknown"}
                    </span>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => handleDeleteCustom(r.name)} disabled={!isAdmin || deleting === r.name} className="h-7 w-7 hover:bg-red-500/10" aria-label={`Delete ${r.name} command`}>
                    {deleting === r.name
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin text-red-400" />
                      : <Trash2 className="h-3.5 w-3.5 text-red-400" />}
                  </Button>
                </div>
              );
            })
          )}
        </div>

        {/* Add new custom role */}
        {draft.customRoles.length < maxCustom ? (
          <div className="p-3 rounded-xl border border-dashed border-white/10 bg-white/[0.01]">
            <p className="text-xs text-gray-500 mb-2 font-medium">Add New Custom Command</p>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
              <div className="space-y-1">
                <Label className="text-[10px] text-gray-500">Command name</Label>
                <Input
                  value={newName} onChange={(e) => { setNewName(e.target.value); setAddError(""); }}
                  placeholder="e.g. dj, artist"
                  className="bg-branding-dark/60 border-white/10 text-xs h-9"
                  maxLength={30}
                  disabled={!isAdmin || adding}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-gray-500">Role to assign</Label>
                <RoleSelect
                  roles={roles} value={newRoleId} onChange={setNewRoleId} placeholder="Select role…"
                  disabled={!isAdmin || adding} owner={isOwner} actorTopRolePosition={actorTopRolePosition}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleAddCustom} disabled={!isAdmin || adding} className="h-9 bg-branding-purple hover:bg-branding-purple/90 w-full sm:w-auto">
                  {adding ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Plus className="h-4 w-4 mr-1.5" />}
                  {adding ? "Adding…" : "Add"}
                </Button>
              </div>
            </div>
            {addError && (
              <p className="mt-2 text-xs text-red-400 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> {addError}
              </p>
            )}
          </div>
        ) : (
          <p className="text-xs text-gray-500 text-center py-3">
            Maximum {maxCustom} custom role commands reached. Delete one to add another.
          </p>
        )}
      </Card>

      {isOwner && (
        <Card className="mt-4 border-red-500/20 bg-red-500/[0.03] p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-red-300">Danger Zone</h2>
              <p className="mt-1 text-xs text-gray-400">
                Deletes all main role slots, custom commands, and the required role.
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-red-500/40 text-red-300 hover:bg-red-500/10">
                  <RotateCcw className="mr-2 h-4 w-4" /> Reset All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-branding-dark border-white/10">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-white">Reset all custom-role settings?</AlertDialogTitle>
                  <AlertDialogDescription className="text-gray-400">
                    This deletes all main role slots, custom commands, and the required role. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-white/10 text-gray-300">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReset} disabled={resetting} className="bg-red-600 hover:bg-red-700">
                    {resetting ? "Resetting…" : "Reset All"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </Card>
      )}
    </ServerLayout>
  );
}
