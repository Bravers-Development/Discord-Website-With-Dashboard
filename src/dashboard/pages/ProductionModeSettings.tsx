import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle, Check, ChevronDown, CircleHelp, Info, Loader2, LockKeyhole,
  RotateCcw, Save, Shield, Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { BotApiError, dashApi, getBotApiErrorMessage } from "../api";
import type { ProdConfigResponse } from "../types";

interface ProductionModeSettingsProps {
  guildId: string | undefined;
  currentMode: number;
  isOwner: boolean;
  premium: boolean;
}

interface SettingDefinition {
  key: string;
  label: string;
  description: string;
}

interface EventThresholdGroup {
  label: string;
  l2: string;
  l3?: string;
}

const EVENT_THRESHOLDS: EventThresholdGroup[] = [
  { label: "Bans", l2: "thr_ban_l2", l3: "thr_ban_l3" },
  { label: "Kicks", l2: "thr_kick_l2", l3: "thr_kick_l3" },
  { label: "Bot Adds", l2: "thr_bot_add_l2", l3: "thr_bot_add_l3" },
  { label: "Channel Create", l2: "thr_ch_create_l2", l3: "thr_ch_create_l3" },
  { label: "Channel Delete", l2: "thr_ch_delete_l2", l3: "thr_ch_delete_l3" },
  { label: "Channel Update", l2: "thr_ch_update_l2" },
  { label: "Role Create", l2: "thr_role_create_l2" },
  { label: "Role Delete", l2: "thr_role_delete_l2", l3: "thr_role_delete_l3" },
  { label: "Role Update", l2: "thr_role_update_l2", l3: "thr_role_update_l3" },
  { label: "Guild Update", l2: "thr_guild_update_l2", l3: "thr_guild_update_l3" },
  { label: "Webhook Create", l2: "thr_webhook_create_l2" },
  { label: "Webhook Delete", l2: "thr_webhook_delete_l2" },
  { label: "Integration", l2: "thr_integration_l2" },
  { label: "Member Prune", l2: "thr_prune_l2" },
  { label: "Member Role Change", l2: "thr_member_update_l2" },
  { label: "@everyone Mention", l2: "thr_everyone_mention_l2" },
];

const BURST_SETTINGS: SettingDefinition[] = [
  { key: "burst_ban", label: "Ban Burst", description: "Bans inside a 2-second window trigger an immediate L2 role strip, catching rapid scripted activity before the longer event window completes." },
  { key: "burst_kick", label: "Kick Burst", description: "Kicks inside a 2-second window trigger an immediate L2 role strip to stop a fast member purge." },
  { key: "burst_ch_create", label: "Channel Create Burst", description: "Rapid channel creation inside 2 seconds triggers an immediate L2 role strip." },
  { key: "burst_ch_delete", label: "Channel Delete Burst", description: "Rapid channel deletion inside 2 seconds triggers an immediate L2 role strip." },
  { key: "burst_ch_update", label: "Channel Update Burst", description: "Rapid channel changes inside 2 seconds trigger an immediate L2 role strip." },
  { key: "burst_role_delete", label: "Role Delete Burst", description: "Rapid role deletion inside 2 seconds triggers an immediate L2 role strip." },
  { key: "burst_bot_add", label: "Bot Add Burst", description: "Rapid bot additions inside 2 seconds trigger an immediate L2 role strip, limiting automated bot raids." },
];

const SCORE_SETTINGS: SettingDefinition[] = [
  { key: "cross_score_l2", label: "Role Strip Score (L2)", description: "Combined threat score across different action types that triggers role stripping. Raise this to tolerate more mixed activity; lower it for faster intervention." },
  { key: "cross_score_l3", label: "Permanent Ban Score (L3)", description: "Combined threat score across different action types that triggers a permanent ban. This must remain higher than the L2 role-strip score." },
];

const SUSTAINED_GROUPS: { label: string; prefix: string; description: string }[] = [
  { label: "Bans", prefix: "sustained_ban", description: "Detects a sustained ban wave as a share of the server population over 60 seconds." },
  { label: "Channel Deletes", prefix: "sustained_chdl", description: "Detects widespread channel deletion over 60 seconds, even when no individual actor crosses an event threshold." },
  { label: "Role Deletes", prefix: "sustained_rldl", description: "Detects widespread role deletion over 60 seconds, even when no individual actor crosses an event threshold." },
];

const ADVANCED_SETTINGS: SettingDefinition[] = [
  { key: "velocity_l3", label: "Velocity Threshold", description: "Total actions of any tracked type inside 2 seconds before an immediate L3 permanent ban. Lower values react faster but are more aggressive." },
  { key: "score_decay_seconds", label: "Score Decay Time", description: "How long actions remain in the threat score. A longer duration keeps earlier actions relevant and makes later actions more sensitive." },
  { key: "punished_ttl_seconds", label: "Punished User Memory", description: "How long Bravers remembers a punished user to avoid repeatedly applying punishment during the same incident." },
];

const L3_PAIRS: [string, string][] = [
  ...EVENT_THRESHOLDS.filter((event): event is EventThresholdGroup & { l3: string } => Boolean(event.l3))
    .map(({ l2, l3 }) => [l2, l3] as [string, string]),
  ["cross_score_l2", "cross_score_l3"],
];

const ALL_DECLARED_KEYS = new Set([
  ...EVENT_THRESHOLDS.flatMap(({ l2, l3 }) => l3 ? [l2, l3] : [l2]),
  ...BURST_SETTINGS.map(({ key }) => key),
  ...SCORE_SETTINGS.map(({ key }) => key),
  ...SUSTAINED_GROUPS.flatMap(({ prefix }) => [
    `${prefix}_pct_l2`, `${prefix}_abs_l2`, `${prefix}_pct_l3`, `${prefix}_abs_l3`,
  ]),
  "eo_multiplier",
  ...ADVANCED_SETTINGS.map(({ key }) => key),
]);

const OPTION_CATALOG: { title: string; description: string; example: string; options: { key: string; label: string }[] }[] = [
  {
    title: "A. Per-Event Action Thresholds (10-second window)",
    description: "Action counts before Bravers responds to trusted users. L2 strips roles; L3 permanently bans.",
    example: "If a ban L2 threshold is 10, the 10th ban by a whitelisted user within 10 seconds triggers role stripping. L3 is checked first and permanently bans at its higher threshold.",
    options: EVENT_THRESHOLDS.flatMap(({ label, l2, l3 }) => [
      { key: l2, label: `${label} · L2 role strip` },
      ...(l3 ? [{ key: l3, label: `${label} · L3 permanent ban` }] : []),
    ]),
  },
  {
    title: "B. Burst Detection (2-second window)",
    description: "Rapid scripted activity thresholds for an immediate L2 response, checked separately from the 10-second count.",
    example: "If Ban Burst is set to 5, five bans in 2 seconds trigger an immediate role strip. Extra Owners get the configured leniency multiplier.",
    options: BURST_SETTINGS.map(({ key, label }) => ({ key, label })),
  },
  {
    title: "C. Cross-Action Score (combined threat)",
    description: "Combined score thresholds that trigger role stripping or a permanent ban.",
    example: "10 bans (6 points each) + 5 channel deletions (10 each) + 4 role deletions (12 each) = 158 points, enough to cross an L2 threshold of 150.",
    options: SCORE_SETTINGS.map(({ key, label }) => ({ key, label })),
  },
  {
    title: "D. Sustained Rate Limits (percentage-based)",
    description: "Sustained counts for a trusted actor compared with server size. A separate guild-wide emergency layer also monitors aggregate damage.",
    example: "For bans, 10% of 1,000 members is 100. With a floor of 50, the L2 threshold is max(100, 50) = 100 bans in 60 seconds.",
    options: SUSTAINED_GROUPS.flatMap(({ label, prefix }) => [
      { key: `${prefix}_pct_l2`, label: `${label} · L2 percentage` },
      { key: `${prefix}_abs_l2`, label: `${label} · L2 absolute floor` },
      { key: `${prefix}_pct_l3`, label: `${label} · L3 percentage` },
      { key: `${prefix}_abs_l3`, label: `${label} · L3 absolute floor` },
    ]),
  },
  {
    title: "E. Extra Owner Leniency",
    description: "The threshold multiplier applied to Extra Owners.",
    example: "With a 3× multiplier, a base threshold of 10 becomes 30 actions for an Extra Owner.",
    options: [{ key: "eo_multiplier", label: "Leniency Multiplier (2×–5×)" }],
  },
  {
    title: "F. Advanced Timing",
    description: "How long Bravers remembers past actions and how quickly it escalates.",
    example: "At a 30-second score decay, earlier actions continue contributing to the combined score for about 30 seconds.",
    options: ADVANCED_SETTINGS.map(({ key, label }) => ({ key, label })),
  },
];

const EVENT_NAMES: Record<string, string> = {
  ban: "bans", kick: "kicks", bot_add: "bot additions", ch_create: "channel creations",
  ch_delete: "channel deletions", ch_update: "channel changes", role_create: "role creations",
  role_delete: "role deletions", role_update: "role changes", guild_update: "server changes",
  webhook_create: "webhook creations", webhook_delete: "webhook deletions", integration: "integration changes",
  prune: "member prunes", member_update: "member role changes", everyone_mention: "@everyone mentions",
};

function displayLabel(key: string): string {
  return key.replace(/^thr_/, "").replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getDescription(key: string): string {
  if (key.startsWith("thr_")) {
    const tier = key.endsWith("_l3") ? "L3 permanent ban" : "L2 role strip";
    const action = key.replace(/^thr_/, "").replace(/_l[23]$/, "");
    return `Number of ${EVENT_NAMES[action] ?? action.replace(/_/g, " ")} a whitelisted user can perform in 10 seconds before Bravers applies ${tier}.`;
  }
  if (key.startsWith("burst_")) {
    const setting = BURST_SETTINGS.find((item) => item.key === key);
    return setting?.description ?? "Immediate L2 role-strip threshold for rapid actions inside a 2-second window.";
  }
  if (key.startsWith("cross_score_")) {
    return SCORE_SETTINGS.find((item) => item.key === key)?.description ?? "Combined threat score threshold across different action types.";
  }
  if (key.startsWith("sustained_")) {
    const group = SUSTAINED_GROUPS.find(({ prefix }) => key.startsWith(prefix));
    const tier = key.endsWith("_l3") ? "L3 permanent-ban" : "L2 role-strip";
    return `${group?.description ?? "Detects server-wide destructive activity."} ${key.includes("_pct_") ? `Percentage that triggers the ${tier} response.` : `Minimum absolute count required before the ${tier} percentage rule can trigger.`}`;
  }
  if (key === "eo_multiplier") {
    return "Multiplies event, burst, velocity, score, and sustained thresholds for Extra Owners, giving them more tolerance than regular whitelisted users.";
  }
  if (key === "velocity_l3") return "Total number of tracked dangerous actions from one user in 2 seconds before an immediate L3 permanent ban.";
  if (key === "score_decay_seconds") return "How long action points remain in the combined threat score. Longer decay keeps earlier actions relevant for longer.";
  if (key === "punished_ttl_seconds") return "How long Bravers remembers a punishment and suppresses another punishment at the same or lower level for that user.";
  return "This threshold controls how aggressively Production Mode responds to trusted-user actions.";
}

function isPercentage(key: string): boolean {
  return key.startsWith("sustained_") && key.includes("_pct_");
}

function toDisplayValue(key: string, value: number): string {
  return String(isPercentage(key) ? Number((value * 100).toFixed(4)) : value);
}

function fromDisplayValue(key: string, value: number): number {
  return isPercentage(key) ? value / 100 : value;
}

function getSettingExample(key: string, displayValue: number, values: Record<string, number>): string {
  const numericValue = Number.isFinite(displayValue) ? displayValue : 0;
  const multiplier = values.eo_multiplier ?? 3;
  if (key.startsWith("thr_")) {
    const action = key.replace(/^thr_/, "").replace(/_l[23]$/, "");
    const tier = key.endsWith("_l3") ? "permanent ban" : "role strip";
    return `Example: reaching ${numericValue} ${EVENT_NAMES[action] ?? action.replace(/_/g, " ")} in 10 seconds triggers an L${key.endsWith("_l3") ? "3" : "2"} ${tier}. Extra Owners use ${multiplier}× thresholds.`;
  }
  if (key.startsWith("burst_")) {
    const action = BURST_SETTINGS.find((setting) => setting.key === key)?.label.replace(" Burst", "").toLowerCase() ?? "tracked actions";
    return `Example: ${numericValue} ${action} in 2 seconds triggers an immediate L2 role strip. Extra Owners use ${multiplier}× thresholds.`;
  }
  if (key.startsWith("sustained_")) {
    const group = SUSTAINED_GROUPS.find(({ prefix }) => key.startsWith(prefix));
    if (!group) return "This threshold applies to sustained destructive activity.";
    const tier = key.endsWith("_l3") ? "l3" : "l2";
    const pctKey = `${group.prefix}_pct_${tier}`;
    const floorKey = `${group.prefix}_abs_${tier}`;
    const percent = key.includes("_pct_") ? numericValue / 100 : values[pctKey] ?? 0;
    const floor = key.includes("_abs_") ? numericValue : values[floorKey] ?? 0;
    const total = group.prefix === "sustained_ban" ? 1000 : group.prefix === "sustained_chdl" ? 100 : 50;
    const count = Math.max(floor, Math.floor(total * percent));
    const target = group.prefix === "sustained_ban" ? "members" : group.prefix === "sustained_chdl" ? "channels" : "roles";
    const action = group.prefix === "sustained_ban" ? "bans" : group.prefix === "sustained_chdl" ? "channel deletions" : "role deletions";
    const window = group.prefix === "sustained_chdl" ? "5 minutes" : "60 seconds";
    return `Example: at ${Number((percent * 100).toFixed(2))}% and an absolute floor of ${floor}, a ${total}-${target} server reaches this ${tier.toUpperCase()} threshold at ${count} ${action} in ${window}. Extra Owner thresholds are multiplied by ${multiplier}×.`;
  }
  if (key.startsWith("cross_score_")) {
    return `Example: 10 bans (6 points each), 5 channel deletions (10 each), and 4 role deletions (12 each) total 158 points. This ${key.endsWith("_l3") ? "L3" : "L2"} response triggers when its score threshold is reached.`;
  }
  if (key === "eo_multiplier") {
    return `Example: at ${numericValue}×, an Extra Owner needs ${numericValue} times the base event count before the same threshold is reached.`;
  }
  if (key === "velocity_l3") {
    return `Example: ${numericValue} tracked actions in 2 seconds trigger an immediate L3 permanent ban. Extra Owners use ${multiplier}× this threshold.`;
  }
  if (key === "score_decay_seconds") {
    return `Example: with ${numericValue} seconds of decay, an action’s score can contribute to the combined threat score for about ${numericValue} seconds.`;
  }
  if (key === "punished_ttl_seconds") {
    return `Example: after a punishment, Bravers remembers it for ${numericValue} seconds to avoid repeating the same or lower-level punishment during that incident.`;
  }
  return `Example: this setting is currently ${numericValue}; changing it adjusts the related Production Mode response.`;
}

function parseInputValue(value: string | undefined): number {
  return value?.trim() ? Number(value) : Number.NaN;
}

function SettingInfo({ label, description, example, recommended }: { label: string; description: string; example: string; recommended: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" aria-label={`Details about ${label}`} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-500 transition hover:bg-white/10 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
          <Info className="h-4 w-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs border-white/10 bg-[#15191d] text-gray-200">
        <p className="font-semibold text-white">{label}</p>
        <p className="mt-1 leading-relaxed">{description}</p>
        <p className="mt-1 leading-relaxed text-gray-300">{example}</p>
        <p className="mt-1 text-cyan-200">Recommended: {recommended}</p>
      </TooltipContent>
    </Tooltip>
  );
}

function ModePill({ mode, active, label }: { mode: number; active: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${active ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-100" : "border-white/10 bg-white/[0.02] text-gray-500"}`}>
      {label}{active && <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />}
      <span className="sr-only">mode {mode}</span>
    </span>
  );
}

export default function ProductionModeSettings({ guildId, currentMode, isOwner, premium }: ProductionModeSettingsProps) {
  const [config, setConfig] = useState<ProdConfigResponse | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [apiUnavailable, setApiUnavailable] = useState(false);

  const loadConfig = useCallback(async () => {
    if (!guildId) return;
    setLoading(true);
    setLoadError(null);
    setApiUnavailable(false);
    try {
      const response = await dashApi.getProdConfig(guildId);
      setConfig(response);
      setDraft(Object.fromEntries(
        Object.entries(response.effective).map(([key, value]) => [key, toDisplayValue(key, value)]),
      ));
    } catch (error: unknown) {
      if (error instanceof BotApiError && error.status === 405) {
        setConfig(null);
        setApiUnavailable(true);
      } else {
        setLoadError(getBotApiErrorMessage(error, "Could not load Production Mode settings."));
      }
    } finally {
      setLoading(false);
    }
  }, [guildId]);

  useEffect(() => { void loadConfig(); }, [loadConfig]);

  const dirtyKeys = useMemo(() => {
    if (!config) return [];
    return Object.keys(config.effective).filter((key) => {
      const entered = parseInputValue(draft[key]);
      return Number.isFinite(entered) && Math.abs(fromDisplayValue(key, entered) - config.effective[key]) > 1e-10;
    });
  }, [config, draft]);

  const validationErrors = useMemo(() => {
    const errors = new Map<string, string>();
    if (!config) return errors;
    for (const [l2, l3] of L3_PAIRS) {
      const level2 = parseInputValue(draft[l2]);
      const level3 = parseInputValue(draft[l3]);
      if (Number.isFinite(level2) && Number.isFinite(level3) && level3 <= level2) {
        errors.set(l3, "L3 must be greater than L2.");
      }
    }
    for (const [key, value] of Object.entries(draft)) {
      const schema = config.schema[key];
      const numeric = parseInputValue(value);
      if (!schema || !Number.isFinite(numeric)) {
        errors.set(key, "Enter a valid number.");
        continue;
      }
      const stored = fromDisplayValue(key, numeric);
      if (stored < schema.min || stored > schema.max) {
        errors.set(key, `Value must be between ${isPercentage(key) ? `${schema.min * 100}%` : schema.min} and ${isPercentage(key) ? `${schema.max * 100}%` : schema.max}.`);
      }
    }
    return errors;
  }, [config, draft]);

  const canEdit = Boolean(config?.can_edit && !config.premium_required);
  const schemaKeys = useMemo(() => config ? Object.keys(config.schema) : [], [config]);
  const unknownSettings = schemaKeys.filter((key) => !ALL_DECLARED_KEYS.has(key));

  const saveChanges = async () => {
    if (!guildId || !config || !canEdit || dirtyKeys.length === 0 || validationErrors.size > 0) return;
    const changes = Object.fromEntries(dirtyKeys.map((key) => [key, fromDisplayValue(key, Number(draft[key]))]));
    setSaving(true);
    try {
      const result = await dashApi.saveProdConfig(guildId, changes);
      if (!result.ok || result.rejected_keys.length > 0) {
        toast.error(result.rejected_keys.length > 0
          ? `Some values were rejected: ${result.rejected_keys.join(", ")}`
          : "Settings were not saved.");
      } else {
        toast.success("Production Mode settings saved.");
      }
      await loadConfig();
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Could not save Production Mode settings."));
    } finally {
      setSaving(false);
    }
  };

  const resetAll = async () => {
    if (!guildId || !isOwner || !canEdit) return;
    setSaving(true);
    try {
      await dashApi.resetProdConfig(guildId);
      toast.success("Production Mode settings reset to defaults.");
      setResetOpen(false);
      await loadConfig();
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Could not reset Production Mode settings."));
    } finally {
      setSaving(false);
    }
  };

  const updateValue = (key: string, value: string) => setDraft((previous) => ({ ...previous, [key]: value }));

  const renderField = (key: string, label: string, description = getDescription(key)) => {
    if (!config?.schema[key]) return null;
    const schema = config.schema[key];
    const percentage = isPercentage(key);
    const value = draft[key] ?? toDisplayValue(key, config.effective[key]);
    const error = validationErrors.get(key);
    const displayMin = percentage ? schema.min * 100 : schema.min;
    const displayMax = percentage ? schema.max * 100 : schema.max;
    const displayDefault = toDisplayValue(key, schema.default);
    const exampleValues = Object.fromEntries(Object.entries(config.effective).map(([settingKey, effectiveValue]) => {
      const entered = parseInputValue(draft[settingKey]);
      return [settingKey, Number.isFinite(entered) ? fromDisplayValue(settingKey, entered) : effectiveValue];
    }));
    const enteredValue = parseInputValue(value);
    const exampleValue = Number.isFinite(enteredValue)
      ? enteredValue
      : Number(toDisplayValue(key, config.effective[key]));
    const example = getSettingExample(key, exampleValue, exampleValues);
    const recommended = percentage
      ? schema.recommended.replace(/\d+(?:\.\d+)?/g, (part) => `${Number(part) * 100}`) + "%"
      : schema.recommended;

    return (
      <div key={key} className="min-w-0 border-b border-white/[0.06] py-3 last:border-b-0">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <label htmlFor={`prod-${key}`} className="text-sm font-medium text-gray-100">{label}</label>
              {dirtyKeys.includes(key) && <span className="h-1.5 w-1.5 rounded-full bg-amber-300" aria-label="Unsaved change" />}
              <SettingInfo label={label} description={description} example={example} recommended={recommended} />
            </div>
            <p className="text-xs leading-relaxed text-gray-500">{description}</p>
          </div>
          <div className="flex w-[168px] shrink-0 items-center gap-1.5">
            <Input
              id={`prod-${key}`}
              type="number"
              min={displayMin}
              max={displayMax}
              step={percentage ? "0.1" : key === "eo_multiplier" ? "1" : "1"}
              value={value}
              disabled={!canEdit || loading || saving}
              aria-invalid={Boolean(error)}
              onChange={(event) => updateValue(key, event.target.value)}
              className={`h-9 bg-black/20 text-center text-sm text-white disabled:opacity-70 disabled:text-gray-300 ${error ? "border-red-400/70 focus-visible:ring-red-400" : "border-white/10"}`}
            />
            {percentage && <span className="text-xs text-gray-400">%</span>}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!canEdit || saving}
                  aria-label={`Reset ${label} to default`}
                  onClick={() => updateValue(key, displayDefault)}
                  className="h-8 w-8 shrink-0 text-gray-500 hover:text-cyan-200 disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset to default ({displayDefault}{percentage ? "%" : ""})</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <div className="mt-1 flex justify-between gap-3 pr-10 text-[10px] text-gray-600">
          <span>{error ? <span className="text-red-300">{error}</span> : `Range: ${displayMin}${percentage ? "%" : ""}–${displayMax}${percentage ? "%" : ""}`}</span>
          <span>Recommended: {recommended}</span>
        </div>
      </div>
    );
  };

  const renderSimpleSettings = (settings: SettingDefinition[]) => settings
    .filter(({ key }) => config?.schema[key])
    .map(({ key, label, description }) => renderField(key, label, description));

  const sectionHeading = (title: string, description: string) => (
    <div className="mb-3">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
    </div>
  );

  return (
    <TooltipProvider delayDuration={250}>
      <div className="mt-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-white">Production Mode Settings</h2>
              {config && !config.premium_required && <span className="rounded border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-200">Premium</span>}
            </div>
            <p className="mt-1 text-xs text-gray-400">Fine-tune how Bravers responds to trusted users in Production Mode.</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Current Antinuke mode">
            <ModePill mode={0} active={currentMode === 0} label="Strict Mode" />
            <span className="text-gray-700">|</span>
            <ModePill mode={1} active={currentMode === 1} label="Production Mode" />
            <span className="text-gray-700">|</span>
            <ModePill mode={2} active={currentMode === 2} label="Limit System" />
          </div>
        </div>

        {config?.premium_required && (
          <div className="flex items-start gap-3 border border-amber-400/25 bg-amber-400/[0.07] p-4">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-amber-100">Premium required to edit</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-100/70">These settings require Bravers Premium. Your server can still use Production Mode with default settings.</p>
              <Link to="/premium" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-200 hover:text-white">Upgrade to Premium <Sparkles className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        )}

        {currentMode !== 1 && (
          <div className="flex items-start gap-2.5 border border-cyan-400/20 bg-cyan-400/[0.05] p-3 text-xs leading-relaxed text-cyan-100/80">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-200" />
            <p>Your server is not using Production Mode. These settings have no effect until you switch modes in the main Antinuke settings.</p>
          </div>
        )}

        {loading ? (
          <Card className="flex items-center gap-3 border-white/10 bg-white/[0.02] p-6 text-sm text-gray-300">
            <Loader2 className="h-4 w-4 animate-spin text-cyan-200" /> Loading Production Mode configuration…
          </Card>
        ) : loadError ? (
          <Card className="border-amber-400/20 bg-amber-400/[0.04] p-5">
            <div className="flex items-start gap-3">
              <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">Settings could not be loaded</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-400">{loadError}</p>
                <p className="mt-2 text-xs text-gray-500">Production Mode settings are available to the server owner, Extra Owners, and administrators whose highest role is above Bravers.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => void loadConfig()} className="border-white/10 text-gray-200">Retry</Button>
            </div>
          </Card>
        ) : apiUnavailable ? (
          <div className="space-y-4">
            <div className={`flex items-start gap-3 border p-4 ${premium ? "border-cyan-400/20 bg-cyan-400/[0.05]" : "border-amber-400/25 bg-amber-400/[0.07]"}`}>
              <LockKeyhole className={`mt-0.5 h-4 w-4 shrink-0 ${premium ? "text-cyan-200" : "text-amber-300"}`} />
              <div>
                <p className="text-sm font-medium text-white">{premium ? "Production settings are temporarily unavailable" : "Premium required to customize"}</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-300">
                  {premium
                    ? "The shared dashboard API returned Method Not Allowed for the Production Mode config read. These options are shown for reference until the request is accepted."
                    : "Production Mode customization is a Premium feature. Free servers can use Production Mode with Bravers’ defaults; these options are read-only. The shared dashboard API returned Method Not Allowed for the config read."}
                </p>
                {!premium && <Link to="/premium" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-200 hover:text-white">Upgrade to Premium <Sparkles className="h-3.5 w-3.5" /></Link>}
              </div>
            </div>
            <div className="space-y-3" aria-label="Production Mode options, read only">
              {OPTION_CATALOG.map((group) => (
                <section key={group.title} className="border border-white/10 bg-white/[0.02] p-4">
                  <h3 className="text-sm font-semibold text-white">{group.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">{group.description}</p>
                  <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                    {group.options.map((option) => (
                      <li key={option.key} className="border-t border-white/[0.05] py-2">
                        <div className="flex items-center gap-2 text-xs text-gray-200">
                          <LockKeyhole className="h-3 w-3 shrink-0 text-gray-600" />{option.label}
                          {!premium && <span className="ml-auto text-[9px] font-semibold uppercase tracking-wide text-amber-300/70">Premium</span>}
                        </div>
                        <p className="mt-1 pl-5 text-[11px] leading-relaxed text-gray-500">{getDescription(option.key)}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 border-l-2 border-cyan-300/30 pl-3 text-[11px] leading-relaxed text-cyan-100/70"><span className="font-semibold text-cyan-100">Example:</span> {group.example}</p>
                </section>
              ))}
            </div>
            <Button type="button" variant="outline" onClick={() => void loadConfig()} className="border-white/10 text-gray-200">Retry live settings</Button>
          </div>
        ) : config && (
          <>
            {!config.can_edit && !config.premium_required && (
              <div className="flex items-start gap-2.5 border border-amber-400/20 bg-amber-400/[0.05] p-3 text-xs leading-relaxed text-amber-100/80">
                <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <p>You can view these settings, but you don’t have permission to change them. Editing requires the server owner, an Extra Owner, or an administrator with a role strictly above Bravers.</p>
              </div>
            )}

            <Accordion type="multiple" defaultValue={["thresholds"]} className="space-y-2">
              <AccordionItem value="thresholds" className="overflow-hidden rounded-md border border-white/10 bg-white/[0.02] px-4">
                <AccordionTrigger className="py-4 text-left hover:no-underline">
                  <div className="pr-4"><p className="text-sm font-semibold text-white">A. Per-Event Action Thresholds <span className="font-normal text-gray-500">(10-second window)</span></p><p className="mt-1 text-xs font-normal text-gray-500">How many actions a whitelisted user can perform before Bravers steps in. L2 strips roles; L3 permanently bans.</p></div>
                </AccordionTrigger>
                <AccordionContent className="pt-1">
                  <div className="grid gap-3 xl:grid-cols-2">
                    {EVENT_THRESHOLDS.filter(({ l2, l3 }) => config.schema[l2] || (l3 && config.schema[l3])).map((event) => (
                      <div key={event.l2} className="border border-white/[0.07] bg-black/10 px-3">
                        <p className="border-b border-white/[0.06] py-2 text-xs font-semibold text-gray-300">{event.label}</p>
                        {renderField(event.l2, `${event.label} · L2 role strip`)}
                        {event.l3 && renderField(event.l3, `${event.label} · L3 permanent ban`)}
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="bursts" className="overflow-hidden rounded-md border border-white/10 bg-white/[0.02] px-4">
                <AccordionTrigger className="py-4 text-left hover:no-underline"><div className="pr-4"><p className="text-sm font-semibold text-white">B. Burst Detection <span className="font-normal text-gray-500">(2-second window)</span></p><p className="mt-1 text-xs font-normal text-gray-500">Immediate L2 response for rapid scripted actions, without waiting for the 10-second threshold.</p></div></AccordionTrigger>
                <AccordionContent>{renderSimpleSettings(BURST_SETTINGS)}</AccordionContent>
              </AccordionItem>

              <AccordionItem value="scores" className="overflow-hidden rounded-md border border-white/10 bg-white/[0.02] px-4">
                <AccordionTrigger className="py-4 text-left hover:no-underline"><div className="pr-4"><p className="text-sm font-semibold text-white">C. Cross-Action Score <span className="font-normal text-gray-500">(combined threat)</span></p><p className="mt-1 text-xs font-normal text-gray-500">Combines different action types into one threat score, rather than counting a single event.</p></div></AccordionTrigger>
                <AccordionContent>{renderSimpleSettings(SCORE_SETTINGS)}</AccordionContent>
              </AccordionItem>

              <AccordionItem value="sustained" className="overflow-hidden rounded-md border border-white/10 bg-white/[0.02] px-4">
                <AccordionTrigger className="py-4 text-left hover:no-underline"><div className="pr-4"><p className="text-sm font-semibold text-white">D. Sustained Rate Limits <span className="font-normal text-gray-500">(percentage-based)</span></p><p className="mt-1 text-xs font-normal text-gray-500">Server-wide emergency rules for destructive activity, independent of an individual actor’s event count.</p></div></AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-3 xl:grid-cols-3">
                    {SUSTAINED_GROUPS.map(({ label, prefix, description }) => (
                      <div key={prefix} className="border border-white/[0.07] bg-black/10 px-3">
                        <div className="border-b border-white/[0.06] py-2"><p className="text-xs font-semibold text-gray-300">{label}</p><p className="mt-1 text-[10px] leading-relaxed text-gray-600">{description}</p></div>
                        {renderField(`${prefix}_pct_l2`, "L2 percentage")}
                        {renderField(`${prefix}_abs_l2`, "L2 absolute floor")}
                        {renderField(`${prefix}_pct_l3`, "L3 percentage")}
                        {renderField(`${prefix}_abs_l3`, "L3 absolute floor")}
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="owners" className="overflow-hidden rounded-md border border-white/10 bg-white/[0.02] px-4">
                <AccordionTrigger className="py-4 text-left hover:no-underline"><div className="pr-4"><p className="text-sm font-semibold text-white">E. Extra Owner Leniency</p><p className="mt-1 text-xs font-normal text-gray-500">Extra Owners have more tolerance than regular whitelisted users.</p></div></AccordionTrigger>
                <AccordionContent>
                  {config.schema.eo_multiplier && (
                    <div className="py-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex-1"><div className="flex items-center gap-1"><span className="text-sm font-medium text-gray-100">Leniency Multiplier</span><SettingInfo label="Leniency Multiplier" description={getDescription("eo_multiplier")} example={getSettingExample("eo_multiplier", Number(draft.eo_multiplier), config.effective)} recommended={config.schema.eo_multiplier.recommended} /></div><p className="text-xs text-gray-500">Higher values give Extra Owners more room before the same response is triggered.</p></div>
                        <div className="flex gap-1 rounded-md border border-white/10 bg-black/20 p-1" role="group" aria-label="Extra Owner leniency multiplier">
                          {[2, 3, 4, 5].map((multiplier) => (
                            <Button key={multiplier} type="button" variant="ghost" disabled={!canEdit || saving} aria-pressed={Number(draft.eo_multiplier) === multiplier} onClick={() => updateValue("eo_multiplier", String(multiplier))} className={`h-8 min-w-12 px-2 text-xs ${Number(draft.eo_multiplier) === multiplier ? "bg-cyan-300/15 text-cyan-100" : "text-gray-400 hover:text-white"}`}>{multiplier}×</Button>
                          ))}
                        </div>
                        <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" disabled={!canEdit || saving} aria-label="Reset Leniency Multiplier to default" onClick={() => updateValue("eo_multiplier", toDisplayValue("eo_multiplier", config.schema.eo_multiplier.default))} className="h-8 w-8 text-gray-500 hover:text-cyan-200"><RotateCcw className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Reset to default ({config.schema.eo_multiplier.default}×)</TooltipContent></Tooltip>
                      </div>
                      <p className="mt-2 text-[10px] text-gray-600">Recommended: {config.schema.eo_multiplier.recommended}{dirtyKeys.includes("eo_multiplier") && <span className="ml-2 text-amber-300">Unsaved</span>}</p>
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="timing" className="overflow-hidden rounded-md border border-white/10 bg-white/[0.02] px-4">
                <AccordionTrigger className="py-4 text-left hover:no-underline"><div className="pr-4"><p className="text-sm font-semibold text-white">F. Advanced Timing</p><p className="mt-1 text-xs font-normal text-gray-500">Controls how long actions remain relevant. Change these only if you understand the impact.</p></div></AccordionTrigger>
                <AccordionContent>{sectionHeading("Action memory and response speed", "Longer memory windows retain threat signals; faster velocity thresholds make L3 response more aggressive.")}{renderSimpleSettings(ADVANCED_SETTINGS)}</AccordionContent>
              </AccordionItem>

              {unknownSettings.length > 0 && (
                <AccordionItem value="additional" className="overflow-hidden rounded-md border border-white/10 bg-white/[0.02] px-4">
                  <AccordionTrigger className="py-4 text-left hover:no-underline"><div className="pr-4"><p className="text-sm font-semibold text-white">Additional configuration</p><p className="mt-1 text-xs font-normal text-gray-500">Other settings supplied by the active server schema.</p></div></AccordionTrigger>
                  <AccordionContent>{unknownSettings.map((key) => renderField(key, displayLabel(key)))}</AccordionContent>
                </AccordionItem>
              )}
            </Accordion>

            <details className="group border border-white/10 bg-white/[0.02] px-4">
              <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-xs font-semibold text-gray-300 [&::-webkit-details-marker]:hidden">
                <Shield className="h-3.5 w-3.5 text-cyan-200" /> Current Effective Config <ChevronDown className="ml-auto h-4 w-4 transition group-open:rotate-180" />
              </summary>
              <div className="grid gap-x-6 border-t border-white/[0.06] py-2 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(config.effective).map(([key, value]) => (
                  <div key={key} className="flex min-w-0 items-center justify-between gap-2 border-b border-white/[0.04] py-2 text-xs">
                    <span className="truncate text-gray-500">{displayLabel(key)}</span>
                    <span className="shrink-0 font-mono text-gray-200">{toDisplayValue(key, value)}{isPercentage(key) ? "%" : ""}</span>
                  </div>
                ))}
              </div>
            </details>

            <div className="sticky bottom-2 z-10 flex flex-wrap items-center gap-2 border border-white/10 bg-[#101316]/95 p-3 shadow-lg backdrop-blur-sm">
              <div className="mr-auto flex items-center gap-2 text-xs text-gray-400">
                {dirtyKeys.length > 0 ? <><span className="h-1.5 w-1.5 rounded-full bg-amber-300" />{dirtyKeys.length} unsaved {dirtyKeys.length === 1 ? "change" : "changes"}</> : <><Check className="h-3.5 w-3.5 text-emerald-300" />All changes saved</>}
                {validationErrors.size > 0 && <span className="text-red-300">· Fix {validationErrors.size} field error{validationErrors.size === 1 ? "" : "s"}</span>}
              </div>
              {dirtyKeys.length > 0 && <Button type="button" variant="ghost" disabled={saving} onClick={() => setDraft(Object.fromEntries(Object.entries(config.effective).map(([key, value]) => [key, toDisplayValue(key, value)])))} className="h-9 text-gray-300 hover:bg-white/5 hover:text-white">Discard</Button>}
              {isOwner && <Button type="button" variant="outline" disabled={!canEdit || saving} onClick={() => setResetOpen(true)} className="h-9 border-red-400/25 text-red-200 hover:bg-red-400/10 hover:text-white">Reset to Defaults</Button>}
              <Button type="button" disabled={!canEdit || dirtyKeys.length === 0 || validationErrors.size > 0 || saving} onClick={() => void saveChanges()} className="h-9 bg-emerald-500 text-black hover:bg-emerald-400 disabled:bg-white/10 disabled:text-gray-500">
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save Changes
              </Button>
            </div>
          </>
        )}

        <AlertDialog open={resetOpen} onOpenChange={(open) => { if (!saving) setResetOpen(open); }}>
          <AlertDialogContent className="border-white/10 bg-[#111518]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-white">Reset all settings?</AlertDialogTitle>
              <AlertDialogDescription className="text-gray-400">This deletes all custom thresholds and restores Bravers’ defaults for this server. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={saving} className="border-white/10 text-gray-300">Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={saving} onClick={(event) => { event.preventDefault(); void resetAll(); }} className="bg-red-600 text-white hover:bg-red-500">{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Reset Everything</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}