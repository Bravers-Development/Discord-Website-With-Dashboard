import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle, Bolt, CheckCircle2, ChevronRight, Crown, Info, Lock, Settings2,
  Shield, Sparkles, Star, Zap, Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { TabsContent } from "@/components/ui/tabs";
import { LockedAction } from "../LockedAction";
import { ANTINUKE_EVENTS, ANTINUKE_LIMIT_EVENT_KEYS } from "../config";
import { dashApi, getBotApiErrorMessage } from "../api";
import type {
  AntinukeConfig, AntinukeEvents, AntinukeMode, AntinukeLimitsConfig,
  InstantEventsConfig, LimitEventConfig,
} from "../types";

interface AntinukeSettingsProps {
  guildId: string | undefined;
  config: AntinukeConfig;
  currentMode: AntinukeMode;
  premium: boolean;
  onRefresh: () => void;
  enableOpen: boolean;
  setEnableOpen: (open: boolean) => void;
}

const LIMIT_EVENTS: { key: string; eventKey: keyof AntinukeEvents; label: string; defaultThr: number; maxThr: number }[] = [
  { key: "ev_ban", eventKey: "ban", label: "Anti Ban", defaultThr: 3, maxThr: 15 },
  { key: "ev_kick", eventKey: "kick", label: "Anti Kick", defaultThr: 3, maxThr: 15 },
  { key: "ev_rlcr", eventKey: "rlcr", label: "Anti Role Create", defaultThr: 5, maxThr: 30 },
  { key: "ev_rldl", eventKey: "rldl", label: "Anti Role Delete", defaultThr: 3, maxThr: 15 },
  { key: "ev_chcr", eventKey: "chcr", label: "Anti Channel Create", defaultThr: 3, maxThr: 20 },
  { key: "ev_chdl", eventKey: "chdl", label: "Anti Channel Delete", defaultThr: 2, maxThr: 20 },
  { key: "ev_meneve", eventKey: "meneve", label: "Anti Mention Everyone", defaultThr: 0, maxThr: 15 },
  { key: "ev_rlup", eventKey: "rlup", label: "Anti Role Update", defaultThr: 3, maxThr: 15 },
  { key: "ev_mngweb", eventKey: "mngweb", label: "Anti Webhook", defaultThr: 3, maxThr: 15 },
  { key: "ev_integ", eventKey: "integ", label: "Anti Integration", defaultThr: 1, maxThr: 5 },
];
const LIMIT_EVENT_KEYS = ANTINUKE_LIMIT_EVENT_KEYS;
const LIMIT_EVENT_KEY_SET: ReadonlySet<string> = new Set(LIMIT_EVENT_KEYS);

const IP_EVENTS_FREE: { key: keyof InstantEventsConfig; label: string; desc: string }[] = [
  { key: "ip_botadd", label: "Anti Bot Add", desc: "Instantly ban the bot inviter on any bot add" },
  { key: "ip_prune", label: "Anti Prune", desc: "Instantly ban on any member prune attempt" },
  { key: "ip_memup_danger", label: "Anti Dangerous Role Permission Update", desc: "Act when a role with dangerous permissions is updated" },
  { key: "ip_memup_danger_add", label: "Anti Dangerous Role Add", desc: "Act when a dangerous role is assigned to a member" },
  { key: "ip_guild_vanity", label: "Anti Vanity Update", desc: "Act when the server vanity URL is changed" },
];

const IP_EVENTS_PREMIUM: { key: keyof InstantEventsConfig; label: string; desc: string }[] = [
  { key: "ip_guild_rename", label: "Anti Server Rename", desc: "Act when the server name is changed" },
  { key: "ip_guild_icon", label: "Anti Server Icon Change", desc: "Act when the server icon changes" },
  { key: "ip_role_rename", label: "Anti Role Rename", desc: "Act when any role is renamed" },
  { key: "ip_ch_rename", label: "Anti Channel Rename", desc: "Act when any channel is renamed" },
  { key: "ip_emoji_delete", label: "Anti Emoji Delete", desc: "Act when any emoji is deleted" },
  { key: "ip_emoji_rename", label: "Anti Emoji Rename", desc: "Act when any emoji is renamed" },
];

const MODE_META: Record<AntinukeMode, {
  label: string; subtitle: string; how: string; color: string; bg: string; border: string;
  icon: typeof Shield;
}> = {
  0: {
    label: "Strict Mode",
    subtitle: "Immediate punishment with trusted-user bypasses.",
    how: "Every detected protected action is punished immediately. Whitelisted users and extra owners bypass Antinuke protection.",
    color: "text-red-400", bg: "from-red-500/15 to-red-600/5",
    border: "border-red-500/30", icon: Shield,
  },
  1: {
    label: "Production Mode",
    subtitle: "Unstable protection without bypass exceptions.",
    how: "This mode is unstable and may punish any matching action, including actions by whitelisted users and extra owners. Use it only if you understand that it ignores those bypasses.",
    color: "text-blue-400", bg: "from-blue-500/15 to-blue-600/5",
    border: "border-blue-500/30", icon: Settings2,
  },
  2: {
    label: "Limit System",
    subtitle: "Threshold-based protection with trusted-user bypasses.",
    how: "Set a threshold and punishment per tracked event, then optionally configure instant-punishment events. Whitelisted users and extra owners bypass Antinuke checks.",
    color: "text-amber-400", bg: "from-amber-500/15 to-amber-600/5",
    border: "border-amber-500/30", icon: Bolt,
  },
};

const ACTION_LABELS: Record<LimitEventConfig["action"], string> = {
  ban: "🔨 Ban",
  kick: "👢 Kick",
  timeout: "🔇 Timeout (28d)",
  derank: "⬇️ Derank",
};

function defaultLimits(): AntinukeLimitsConfig {
  return Object.fromEntries(
    LIMIT_EVENTS.map((event) => [event.key, { threshold: event.defaultThr, action: "ban" }]),
  );
}

function defaultInstantEvents(): InstantEventsConfig {
  return {
    ip_botadd: false, ip_prune: false, ip_memup_danger: false,
    ip_memup_danger_add: false, ip_guild_vanity: false,
    ip_guild_rename: false, ip_guild_icon: false, ip_role_rename: false,
    ip_ch_rename: false, ip_emoji_delete: false, ip_emoji_rename: false,
  };
}

function eventCount(events: AntinukeEvents): number {
  return ANTINUKE_EVENTS.filter(({ key }) => events[key]).length;
}

function instantEventCount(events: InstantEventsConfig): number {
  return Object.values(events).filter(Boolean).length;
}

function isValidFreeEventSet(events: AntinukeEvents): boolean {
  const count = eventCount(events);
  return count === 0 || count === 1 || count === ANTINUKE_EVENTS.length;
}

function isValidFreeLimitSet(events: AntinukeEvents): boolean {
  const count = LIMIT_EVENT_KEYS.filter((key) => events[key]).length;
  return count === 0 || count === 1 || count === LIMIT_EVENT_KEYS.length;
}

function eventsForSave(
  events: AntinukeEvents,
  mode: AntinukeMode,
  premium: boolean,
): AntinukeEvents {
  if (mode !== 2) return events;

  const selectedLimitEvents = LIMIT_EVENT_KEYS.filter((key) => events[key]).length;
  const freePlanSelectedAllLimitEvents =
    !premium && selectedLimitEvents === LIMIT_EVENT_KEYS.length;

  return Object.fromEntries(ANTINUKE_EVENTS.map(({ key }) => [
    key,
    LIMIT_EVENT_KEY_SET.has(key)
      ? !!events[key]
      : freePlanSelectedAllLimitEvents,
  ])) as AntinukeEvents;
}

export default function AntinukeSettings({
  guildId, config, currentMode, premium, onRefresh, enableOpen, setEnableOpen,
}: AntinukeSettingsProps) {
  const [draftEvents, setDraftEvents] = useState<AntinukeEvents>(config.events);
  const [savedEvents, setSavedEvents] = useState<AntinukeEvents>(config.events);
  const savedEventsRef = useRef(config.events);
  const eventsSavingRef = useRef(false);
  const [eventsIsSaving, setEventsIsSaving] = useState(false);

  const [limitsData, setLimitsData] = useState<AntinukeLimitsConfig>(defaultLimits());
  const [savedLimits, setSavedLimits] = useState<AntinukeLimitsConfig>(defaultLimits());
  const limitsSavingRef = useRef(false);
  const [limitsSaving, setLimitsSaving] = useState(false);
  const [ipData, setIpData] = useState<InstantEventsConfig>(defaultInstantEvents());
  const [savedIp, setSavedIp] = useState<InstantEventsConfig>(defaultInstantEvents());
  const ipSavingRef = useRef(false);
  const wizardActivationRef = useRef(false);
  const [limitsReady, setLimitsReady] = useState(false);
  const [instantReady, setInstantReady] = useState(false);
  const [auxRetryKey, setAuxRetryKey] = useState(0);
  const [ipSaving, setIpSaving] = useState(false);
  const [auxLoading, setAuxLoading] = useState(false);

  const [pendingMode, setPendingMode] = useState<AntinukeMode | null>(null);
  const [modeSaving, setModeSaving] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardSubstep, setWizardSubstep] = useState(0);
  const [wizardMode, setWizardMode] = useState<AntinukeMode | null>(null);
  const [wizardProgress, setWizardProgress] = useState(0);
  const [wizardComplete, setWizardComplete] = useState(false);
  const [wizardAuxReady, setWizardAuxReady] = useState(false);
  const [wizardEvents, setWizardEvents] = useState<AntinukeEvents>(config.events);
  const [wizardIp, setWizardIp] = useState<InstantEventsConfig>(defaultInstantEvents());
  const [wizardIpOverrides, setWizardIpOverrides] = useState<Partial<InstantEventsConfig>>({});
  const [wizardSaving, setWizardSaving] = useState(false);
  const [wizardConfirmOpen, setWizardConfirmOpen] = useState(false);
  const [roleAcknowledged, setRoleAcknowledged] = useState(false);
  const [expandedMode, setExpandedMode] = useState<AntinukeMode | null>(null);

  const eventsDirty = JSON.stringify(draftEvents) !== JSON.stringify(savedEvents);
  const limitsDirty = JSON.stringify(limitsData) !== JSON.stringify(savedLimits);
  const ipDirty = JSON.stringify(ipData) !== JSON.stringify(savedIp);
  const visibleEvents = currentMode === 2
    ? ANTINUKE_EVENTS.filter(({ key }) => LIMIT_EVENT_KEY_SET.has(key))
    : ANTINUKE_EVENTS;
  const selectedLimitEventCount = LIMIT_EVENT_KEYS.filter((key) => draftEvents[key]).length;

  useEffect(() => {
    if (JSON.stringify(config.events) !== JSON.stringify(savedEventsRef.current)) {
      savedEventsRef.current = config.events;
      setDraftEvents(config.events);
      setSavedEvents(config.events);
      setWizardEvents(config.events);
    }
  }, [config.events]);

  useEffect(() => {
    if (!guildId || !config.enabled || currentMode !== 2) return;
    if (wizardActivationRef.current) return;
    let active = true;
    setAuxLoading(true);
    setLimitsReady(false);
    setInstantReady(false);
    let completed = 0;
    const finishLoad = () => {
      completed += 1;
      if (active && completed === 2) {
        setAuxLoading(false);
      }
    };

    void dashApi.getAntinukeLimits(guildId).then((limits) => {
      if (!active || wizardActivationRef.current) return;
      const merged = { ...defaultLimits(), ...limits };
      setLimitsData(merged);
      setSavedLimits(merged);
      setLimitsReady(true);
    }).catch((error: unknown) => {
      if (active) toast.error(getBotApiErrorMessage(error, "Failed to load Antinuke limits."));
    }).finally(finishLoad);

    void dashApi.getInstantEvents(guildId).then((events) => {
      if (!active || wizardActivationRef.current) return;
      const merged = { ...defaultInstantEvents(), ...events };
      setIpData(merged);
      setSavedIp(merged);
      setWizardIp(merged);
      setInstantReady(true);
    }).catch((error: unknown) => {
      if (active) toast.error(getBotApiErrorMessage(error, "Failed to load instant events."));
    }).finally(finishLoad);

    return () => { active = false; };
  }, [guildId, config.enabled, currentMode, auxRetryKey]);

  const saveEvents = useCallback(async (events = draftEvents, enabled = config.enabled) => {
    if (!guildId || eventsSavingRef.current) return false;
    const eventsToSave = eventsForSave(events, currentMode, premium);
    if (!premium) {
      const validSelection = currentMode === 2
        ? isValidFreeLimitSet(events)
        : isValidFreeEventSet(eventsToSave);
      if (!validSelection) {
        toast.error(currentMode === 2
          ? "Free plans can select one Limit System event or all 10."
          : "Free plans can select one event or all 15.");
        return false;
      }
    }
    if (enabled && (currentMode === 2
      ? LIMIT_EVENT_KEYS.every((key) => !eventsToSave[key])
      : eventCount(eventsToSave) === 0)) {
      toast.error(currentMode === 2
        ? "Select at least one Limit System event before enabling Antinuke."
        : "Select at least one protection event before enabling Antinuke.");
      return false;
    }
    eventsSavingRef.current = true;
    setEventsIsSaving(true);
    try {
      await dashApi.saveAntinukeEvents(
        guildId,
        { enabled, events: eventsToSave },
      );
      savedEventsRef.current = eventsToSave;
      setDraftEvents(eventsToSave);
      setSavedEvents(eventsToSave);
      onRefresh();
      toast.success("Antinuke events saved.");
      return true;
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to save Antinuke events."));
      return false;
    } finally {
      eventsSavingRef.current = false;
      setEventsIsSaving(false);
    }
  }, [guildId, draftEvents, config.enabled, currentMode, premium, onRefresh]);

  const saveLimits = useCallback(async (data = limitsData) => {
    if (!guildId || limitsSavingRef.current) return false;
    if (!limitsReady) {
      toast.error("Load the current Limit System settings before saving.");
      return false;
    }
    limitsSavingRef.current = true;
    setLimitsSaving(true);
    try {
      await dashApi.saveAntinukeLimits(guildId, data);
      setSavedLimits(data);
      toast.success("Antinuke limits saved.");
      return true;
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to save Antinuke limits."));
      return false;
    } finally {
      limitsSavingRef.current = false;
      setLimitsSaving(false);
    }
  }, [guildId, limitsData, limitsReady]);

  const saveIp = useCallback(async (data = ipData) => {
    if (!guildId || ipSavingRef.current) return false;
    if (!instantReady) {
      toast.error("Load the current instant-event settings before saving.");
      return false;
    }
    ipSavingRef.current = true;
    setIpSaving(true);
    try {
      await dashApi.saveInstantEvents(guildId, data);
      const savedEvents = {
        ...defaultInstantEvents(),
        ...await dashApi.getInstantEvents(guildId),
      };
      setIpData(savedEvents);
      setSavedIp(savedEvents);
      setWizardIp(savedEvents);
      toast.success("Instant events saved.");
      return true;
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to save instant events."));
      return false;
    } finally {
      ipSavingRef.current = false;
      setIpSaving(false);
    }
  }, [guildId, ipData, instantReady]);

  const setEvent = (key: keyof AntinukeEvents, checked: boolean) => {
    setDraftEvents((previous) => {
      if (currentMode === 2) {
        if (!LIMIT_EVENT_KEY_SET.has(key)) return previous;
        const count = LIMIT_EVENT_KEYS.filter((eventKey) => previous[eventKey]).length;
        const isAll = count === LIMIT_EVENT_KEYS.length;
        if (premium) return { ...previous, [key]: checked };
        if (checked && !previous[key]) {
          if (isAll || count >= 1) return previous;
          return { ...previous, [key]: true };
        }
        if (!checked && isAll) return {};
        return { ...previous, [key]: checked };
      }
      if (premium) return { ...previous, [key]: checked };
      const count = eventCount(previous);
      const isAll = count === ANTINUKE_EVENTS.length;
      if (checked && !isAll) {
        if (count >= 1) return previous;
        return { ...previous, [key]: true };
      }
      if (!checked && isAll) return {};
      if (!checked && count > 1) {
        const remaining = ANTINUKE_EVENTS.find((event) => event.key !== key && previous[event.key]);
        return Object.fromEntries(ANTINUKE_EVENTS.map((event) => [event.key, event.key === remaining?.key]));
      }
      return { ...previous, [key]: checked };
    });
  };

  const requestModeChange = (mode: AntinukeMode) => {
    if (!config.enabled) return;
    if (mode === currentMode) return;
    setPendingMode(null);
    startWizard(true);
    chooseWizardMode(mode);
  };

  const confirmModeChange = async () => {
    if (!guildId || !config.enabled || pendingMode === null || modeSaving) return;
    setModeSaving(true);
    try {
      await dashApi.setAntinukeMode(guildId, pendingMode);
      setPendingMode(null);
      onRefresh();
      toast.success("Antinuke mode updated.");
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to change Antinuke mode."));
    } finally {
      setModeSaving(false);
    }
  };

  const startWizard = (open: boolean) => {
    if (!open) {
      setEnableOpen(false);
      return;
    }
    setWizardStep(0);
    setWizardSubstep(0);
    setWizardProgress(0);
    setWizardComplete(false);
    setRoleAcknowledged(false);
    setWizardMode(null);
    setWizardEvents(config.events);
    setWizardAuxReady(false);
    setWizardIp(ipData);
    setWizardIpOverrides({});
    setEnableOpen(true);
  };

  const loadWizardLimitData = async () => {
    if (!guildId) return;
    setWizardAuxReady(false);
    setAuxLoading(true);
    try {
      const events = await dashApi.getInstantEvents(guildId);
      setWizardIp({ ...defaultInstantEvents(), ...events });
      setWizardIpOverrides({});
      setWizardAuxReady(true);
    } catch (error: unknown) {
      toast.error(getBotApiErrorMessage(error, "Failed to load instant events."));
      setWizardAuxReady(false);
    } finally {
      setAuxLoading(false);
    }
  };

  const chooseWizardMode = (mode: AntinukeMode) => {
    setWizardMode(mode);
    if (mode === 2) {
      const trackedKeys = new Set(LIMIT_EVENTS.map((event) => event.eventKey));
      setWizardEvents((previous) => Object.fromEntries(
        ANTINUKE_EVENTS.map((event) => [event.key, trackedKeys.has(event.key) && !!previous[event.key]]),
      ));
      if (currentMode === 2) {
        void loadWizardLimitData();
      } else {
        setWizardIp(defaultInstantEvents());
        setWizardIpOverrides({});
        setWizardAuxReady(true);
      }
    } else setWizardAuxReady(true);
  };

  const advanceWizardEvents = () => {
    if (wizardMode !== 2 && !premium && !isValidFreeEventSet(wizardEvents)) {
      toast.error("Free plan: enable one event or all 15.");
      return;
    }
    const selectedLimitCount = LIMIT_EVENT_KEYS.filter((key) => wizardEvents[key]).length;
    if (wizardMode === 2 && !premium && !isValidFreeLimitSet(wizardEvents)) {
      toast.error("Free plan: enable one Limit System event or all 10.");
      return;
    }
    if (wizardMode === 2 && selectedLimitCount === 0) {
      toast.error("Select at least one Limit System event before continuing.");
      return;
    }
    if (wizardMode === 2 && wizardSubstep === 0) {
      setWizardSubstep(1);
      return;
    }
    setWizardStep(4);
  };

  const activate = async () => {
    if (!guildId || wizardMode === null || wizardSaving) return;
    const selectedCount = eventCount(wizardEvents);
    const selectedLimitCount = LIMIT_EVENT_KEYS.filter((key) => wizardEvents[key]).length;
    if (wizardMode === 2 && selectedLimitCount === 0) {
      toast.error("Select at least one Limit System event.");
      setWizardStep(3);
      setWizardSubstep(0);
      return;
    }
    if (wizardMode !== 2 && selectedCount === 0) {
      toast.error("Select at least one protection event before enabling Antinuke.");
      setWizardStep(3);
      return;
    }
    if (wizardMode !== 2 && !premium && !isValidFreeEventSet(wizardEvents)) {
      toast.error("Free plan: enable one event or all 15.");
      setWizardStep(3);
      return;
    }
    if (wizardMode === 2 && !premium && !isValidFreeLimitSet(wizardEvents)) {
      toast.error("Free plan: enable one Limit System event or all 10.");
      setWizardStep(3);
      setWizardSubstep(0);
      return;
    }

    setWizardSaving(true);
    wizardActivationRef.current = true;
    setWizardProgress(0);
    setWizardComplete(false);
    try {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 400));
      if (eventsSavingRef.current) {
        toast.error("Antinuke events are already being saved.");
        return;
      }
      if (wizardMode !== currentMode) {
        await dashApi.setAntinukeMode(guildId, wizardMode);
        const updatedMode = await dashApi.getAntinukeMode(guildId);
        if (updatedMode.mode !== wizardMode) {
          throw new Error(`Could not switch Antinuke to ${MODE_META[wizardMode].label}. Please try again.`);
        }
      }
      setWizardProgress(1);
      if (wizardMode === 2) {
        const instantEvents = await dashApi.getInstantEvents(guildId);
        const mergedInstantEvents = {
          ...defaultInstantEvents(),
          ...instantEvents,
          ...wizardIpOverrides,
        };
        await dashApi.saveInstantEvents(guildId, mergedInstantEvents);
        setIpData(mergedInstantEvents);
        setSavedIp(mergedInstantEvents);
      }
      setWizardProgress(2);
      eventsSavingRef.current = true;
      const eventsToSave = eventsForSave(wizardEvents, wizardMode, premium);
      await dashApi.saveAntinukeEvents(
        guildId,
        { enabled: true, events: eventsToSave },
      );
      savedEventsRef.current = eventsToSave;
      setSavedEvents(eventsToSave);
      eventsSavingRef.current = false;
      setWizardProgress(3);
      const [activatedConfig, activatedMode] = await Promise.all([
        dashApi.getAntinuke(guildId),
        dashApi.getAntinukeMode(guildId),
      ]);
      if (!activatedConfig.enabled || activatedMode.mode !== wizardMode) {
        throw new Error("Antinuke did not become active. Please retry activation.");
      }
      onRefresh();
      setWizardProgress(4);
      setWizardComplete(true);
      await new Promise<void>((resolve) => window.setTimeout(resolve, 850));
      setWizardConfirmOpen(false);
      setEnableOpen(false);
      toast.success("Antinuke enabled.");
    } catch (error: unknown) {
      onRefresh();
      toast.error(getBotApiErrorMessage(error, "Failed to enable Antinuke."));
    } finally {
      wizardActivationRef.current = false;
      eventsSavingRef.current = false;
      setWizardSaving(false);
    }
  };

  const requestActivation = () => {
    if (wizardMode === null) return;
    if (wizardMode !== currentMode) {
      setWizardConfirmOpen(true);
      return;
    }
    void activate();
  };

  return (
    <>
      <TabsContent value="mode" className="mt-4">
        {!config.enabled ? (
          <LockedPanel
            icon={Lock}
            title="Protection Mode Locked"
            reason="Enable Antinuke before changing the protection mode."
            action="Enable Antinuke"
            onAction={() => startWizard(true)}
          />
        ) : (
          <Card className="p-4 sm:p-5 bg-white/[0.02] border-white/5">
            <div className="flex items-center gap-2 mb-4">
              <Settings2 className="h-4 w-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-white">Protection Mode</h3>
              {modeSaving && <Loader2 className="h-3.5 w-3.5 animate-spin text-gray-500 ml-auto" />}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {([0, 1, 2] as AntinukeMode[]).map((mode) => {
                const meta = MODE_META[mode];
                const Icon = meta.icon;
                const active = currentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => requestModeChange(mode)}
                    disabled={modeSaving}
                    className={`relative text-left p-4 rounded-xl border transition-all group ${
                      active ? `bg-gradient-to-br ${meta.bg} ${meta.border}` : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05]"
                    }`}
                  >
                    {active && <span className={`absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full ${meta.color} bg-black/30`}>ACTIVE</span>}
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${active ? `bg-gradient-to-br ${meta.bg}` : "bg-white/5"}`}>
                      <Icon className={`h-4 w-4 ${active ? meta.color : "text-gray-500"}`} />
                    </div>
                    <p className={`text-sm font-bold mb-1 ${active ? meta.color : "text-gray-300"}`}>{meta.label}</p>
                    <p className="text-[11px] text-gray-500 leading-relaxed">{meta.subtitle}</p>
                    <p className="mt-2 text-[10px] text-gray-500 leading-relaxed">{meta.how}</p>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </TabsContent>

      <TabsContent value="events" className="mt-4">
        {!config.enabled ? (
          <LockedPanel
            icon={Lock}
            title="Antinuke is disabled"
            reason="Event selection is part of Antinuke setup. Enable protection and choose events in the setup wizard."
            action="Set Up Antinuke"
            onAction={() => startWizard(true)}
          />
        ) : (
        <Card className="p-4 bg-white/[0.02] border-white/5">
          {!premium && (
            <div className="mb-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-2">
              <Crown className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-200/90">
                {currentMode === 2
                  ? "Free plan: select one Limit System event or all 10."
                  : "Free plan: select one event or all 15."}
              </p>
            </div>
          )}
          {!premium && (
            <div className="mb-3 flex justify-end">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDraftEvents(Object.fromEntries(ANTINUKE_EVENTS.map((event) => [
                  event.key,
                  currentMode === 2 && !LIMIT_EVENT_KEY_SET.has(event.key) ? false : true,
                ])))}
                className="border-amber-500/30 text-amber-300 hover:bg-amber-500/10"
              >
                Enable all {currentMode === 2 ? "10" : "15"} events
              </Button>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {visibleEvents.map((event) => (
              <div key={event.key} className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                <div>
                  <span className="text-sm text-white">{event.label}</span>
                  <p className="text-[10px] text-gray-500 mt-0.5">{event.desc}</p>
                </div>
                <Switch
                  checked={!!draftEvents[event.key]}
                  disabled={
                    eventsIsSaving ||
                    (!premium && currentMode === 2 && selectedLimitEventCount >= 1 &&
                      selectedLimitEventCount < LIMIT_EVENT_KEYS.length && !draftEvents[event.key]) ||
                    (!premium && currentMode !== 2 && eventCount(draftEvents) >= 1 &&
                      eventCount(draftEvents) < ANTINUKE_EVENTS.length && !draftEvents[event.key])
                  }
                  onCheckedChange={(checked) => setEvent(event.key, checked)}
                />
              </div>
            ))}
          </div>
          <ResourceSaveBar
            dirty={eventsDirty}
            saving={eventsIsSaving}
            onSave={() => void saveEvents()}
            onDiscard={() => setDraftEvents(savedEvents)}
            saveLabel="Save Events"
          />
          <div className="mt-3 flex justify-end">
            {config.enabled ? (
              <Button
                variant="outline"
                disabled={eventsIsSaving}
                onClick={() => void saveEvents(draftEvents, false)}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                Disable Antinuke
              </Button>
            ) : (
              <Button onClick={() => startWizard(true)} className="bg-gradient-to-r from-amber-500 to-red-500 text-white">
                Enable Antinuke
              </Button>
            )}
          </div>
        </Card>
        )}
      </TabsContent>

      <TabsContent value="limits" className="mt-4">
        {!config.enabled ? (
          <LockedPanel icon={Bolt} title="Limit System Locked" reason="Enable Antinuke before editing thresholds." action="Enable Antinuke" onAction={() => startWizard(true)} />
        ) : currentMode !== 2 ? (
          <LockedPanel icon={Bolt} title="Limit System Not Active" reason="Switch to Limit System mode to configure thresholds." action="Switch to Limit System" onAction={() => requestModeChange(2)} />
        ) : (
          <Card className="p-4 bg-white/[0.02] border-white/5">
            <div className="flex items-center gap-2 mb-4">
              <Bolt className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-white">Per-Event Thresholds</h3>
              {auxLoading && <Loader2 className="h-3.5 w-3.5 animate-spin ml-auto text-gray-400" />}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-white/5">
                  <th className="text-left py-2 pr-4">Event</th><th className="py-2 px-3">Threshold</th><th className="py-2 px-3">Punishment</th>
                </tr></thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {LIMIT_EVENTS.map((event) => {
                    const value = limitsData[event.key] || { threshold: event.defaultThr, action: "ban" as const };
                    const instant = event.key === "ev_meneve";
                    return (
                      <tr key={event.key}>
                        <td className="py-2.5 pr-4 text-white">{event.label}<p className="text-[10px] text-gray-600">max: {event.maxThr}</p></td>
                        <td className="py-2.5 px-3">
                          <Input
                            type="number" min={instant ? 0 : 1} max={event.maxThr} value={value.threshold}
                            onChange={(e) => {
                              const threshold = Math.max(instant ? 0 : 1, Math.min(event.maxThr, Number.parseInt(e.target.value, 10) || (instant ? 0 : 1)));
                              setLimitsData((previous) => ({ ...previous, [event.key]: { ...value, threshold } }));
                            }}
                            className="w-20 mx-auto text-center bg-branding-dark/60 border-white/10 h-8 text-xs"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <Select
                            value={value.action}
                            onValueChange={(action: LimitEventConfig["action"]) => setLimitsData((previous) => ({ ...previous, [event.key]: { ...value, action } }))}
                          >
                            <SelectTrigger className="w-32 mx-auto bg-branding-dark/60 border-white/10 h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-branding-darker border-white/10">
                              {Object.entries(ACTION_LABELS).map(([action, label]) => <SelectItem key={action} value={action} className="text-xs">{label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {!limitsReady && (
              <p className="mt-3 text-xs text-amber-300">
                {auxLoading ? "Loading saved limit settings…" : "Saved limit settings could not be loaded. Retry before saving to avoid overwriting them."}
                {!auxLoading && <Button variant="link" size="sm" onClick={() => setAuxRetryKey((key) => key + 1)}>Retry</Button>}
              </p>
            )}
            <ResourceSaveBar dirty={limitsDirty && limitsReady} saving={limitsSaving || !limitsReady} onSave={() => void saveLimits()} onDiscard={() => setLimitsData(savedLimits)} saveLabel="Save Limits" />
          </Card>
        )}
      </TabsContent>

      <TabsContent value="instant" className="mt-4">
        {!config.enabled ? (
          <LockedPanel icon={Zap} title="Instant Punishment Locked" reason="Enable Antinuke before editing instant events." action="Enable Antinuke" onAction={() => startWizard(true)} />
        ) : currentMode !== 2 ? (
          <LockedPanel icon={Zap} title="Instant Punishment Not Available" reason="Instant events require Limit System mode." action="Switch to Limit System" onAction={() => requestModeChange(2)} />
        ) : (
          <div className="space-y-4">
            <InstantEventGroup events={IP_EVENTS_FREE} data={ipData} saving={ipSaving || !instantReady} onToggle={(key, checked) => setIpData((previous) => ({ ...previous, [key]: checked }))} title="Free Instant Events" />
            <Card className="p-4 bg-white/[0.02] border-white/5">
              <div className="flex items-center gap-2 mb-4">
                <Star className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">Premium Instant Events</h3>
                <span className="ml-auto text-[10px] text-amber-400">{premium ? "Unlocked" : "Premium Only"}</span>
              </div>
              <div className="space-y-2">
                {IP_EVENTS_PREMIUM.map((event) => (
                  <div key={event.key} className="flex items-center justify-between p-2.5 rounded-lg border border-white/5">
                    <div><span className="text-sm text-white">{event.label}</span><p className="text-[10px] text-gray-500 mt-0.5">{event.desc}</p></div>
                    <LockedAction forceLocked={!premium} reason="Premium feature - upgrade to unlock premium instant events.">
                      <Switch checked={!!ipData[event.key]} disabled={!premium || ipSaving || !instantReady} onCheckedChange={(checked) => setIpData((previous) => ({ ...previous, [event.key]: checked }))} />
                    </LockedAction>
                  </div>
                ))}
              </div>
              {!premium && <Link to="/premium" className="block mt-3 text-right text-xs font-bold text-amber-400">Upgrade to Premium →</Link>}
            </Card>
            {!instantReady && (
              <p className="mt-3 text-xs text-amber-300">
                {auxLoading ? "Loading saved instant-event settings…" : "Saved settings could not be loaded. Retry before saving to avoid overwriting them."}
                {!auxLoading && <Button variant="link" size="sm" onClick={() => setAuxRetryKey((key) => key + 1)}>Retry</Button>}
              </p>
            )}
            <ResourceSaveBar dirty={ipDirty && instantReady} saving={ipSaving || !instantReady} onSave={() => void saveIp()} onDiscard={() => setIpData(savedIp)} saveLabel="Save Events" />
          </div>
        )}
      </TabsContent>

      <AlertDialog open={pendingMode !== null} onOpenChange={(open) => { if (!open && !modeSaving) setPendingMode(null); }}>
        <AlertDialogContent className="bg-branding-darker border-white/10 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Change Protection Mode?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              {pendingMode !== null && (
                <>
                  Switch to <strong className={MODE_META[pendingMode].color}>{MODE_META[pendingMode].label}</strong>?
                  {pendingMode === 1
                    ? "Production Mode is unstable and ignores whitelist and extra-owner bypasses."
                    : pendingMode === 0 || pendingMode === 2
                      ? "Whitelisted users and extra owners bypass Strict Mode and Limit System."
                      : "Protection behavior will change."}
                </>
              )}
              {modeSaving && pendingMode !== null && (
                <div className={`mt-4 flex items-center gap-2 rounded-lg border ${MODE_META[pendingMode].border} bg-white/[0.03] p-3 ${MODE_META[pendingMode].color}`}>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="animate-pulse">
                    {premium ? "Applying premium safeguards" : "Applying protection mode"} · {MODE_META[pendingMode].label}
                  </span>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={modeSaving} className="border-white/10 text-gray-300">Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={modeSaving} onClick={confirmModeChange} className="bg-amber-500 hover:bg-amber-400 text-black font-semibold">
              {modeSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Confirm Change
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={wizardConfirmOpen} onOpenChange={(open) => { if (!wizardSaving) setWizardConfirmOpen(open); }}>
        <AlertDialogContent className="bg-branding-darker border-white/10 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Confirm protection mode</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              {wizardMode !== null && (
                <>
                  {config.enabled ? `Switch to ${MODE_META[wizardMode].label}? ` : `Enable Antinuke in ${MODE_META[wizardMode].label}? `}
                  {wizardMode === 1
                    ? "Production Mode is unstable and ignores whitelist and extra-owner bypasses."
                    : "Whitelisted users and extra owners bypass protection in this mode."}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={wizardSaving} className="border-white/10 text-gray-300">Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={wizardSaving} onClick={() => void activate()} className="bg-amber-500 hover:bg-amber-400 text-black font-semibold">
              {wizardSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Confirm and Activate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={enableOpen} onOpenChange={(open) => {
        if (wizardStep === 1 && !open) return;
        if (!wizardSaving) setEnableOpen(open);
      }}>
        <DialogContent
          className="bg-branding-darker border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto"
          onEscapeKeyDown={(event) => { if (wizardStep === 1) event.preventDefault(); }}
          onPointerDownOutside={(event) => { if (wizardStep === 1) event.preventDefault(); }}
        >
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-amber-400" />
              {wizardSaving || wizardComplete
                ? `Setting up ${wizardMode === null ? "Antinuke" : MODE_META[wizardMode].label}`
                : `Enable Antinuke · Step ${wizardStep + 1} of 5`}
            </DialogTitle>
          </DialogHeader>

          {(wizardSaving || wizardComplete) && wizardMode !== null ? (
            <SetupProgress
              mode={wizardMode}
              premium={premium}
              step={wizardProgress}
              complete={wizardComplete}
            />
          ) : (
          <>
          {wizardStep === 1 && (
            <div className="py-3 space-y-4">
              <h3 className="text-base font-semibold text-white">Role hierarchy warning</h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                Bravers can only punish attackers whose highest role is below Bravers' role. Move Bravers' role above the roles it must moderate in Server Settings → Roles.
              </p>
              <label className="flex items-start gap-3 text-sm text-gray-200">
                <Checkbox checked={roleAcknowledged} onCheckedChange={(checked) => setRoleAcknowledged(checked === true)} />
                <span>I understand Bravers cannot punish members whose top role is equal to or above Bravers.</span>
              </label>
            </div>
          )}

          {wizardStep === 2 && (
            <div className="py-3 space-y-3 text-sm text-gray-300">
              <h3 className="text-base font-semibold text-white">Before you enable</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>Choose the protection mode that fits your server.</li>
                <li>Select the events Bravers should protect.</li>
                <li>Whitelist and extra-owner bypasses apply in Strict and Limit System, but not Production Mode.</li>
              </ul>
            </div>
          )}

          {wizardStep === 0 && (
            <div className="py-3 grid gap-3 sm:grid-cols-3">
              {([0, 1, 2] as AntinukeMode[]).map((mode) => {
                const meta = MODE_META[mode];
                const Icon = meta.icon;
                const selected = wizardMode === mode;
                return (
                  <Card key={mode} className={`p-3 bg-white/[0.02] ${selected ? meta.border : "border-white/10"}`}>
                    <button type="button" className="w-full text-left" onClick={() => chooseWizardMode(mode)}>
                      <Icon className={`h-5 w-5 mb-2 ${meta.color}`} />
                      <p className="text-sm font-bold text-white">{meta.label}</p>
                      <p className="text-xs text-gray-400 mt-1">{meta.subtitle}</p>
                    </button>
                    <button type="button" className={`mt-2 text-xs ${meta.color}`} onClick={() => setExpandedMode(expandedMode === mode ? null : mode)}>
                      How it works <ChevronRight className={`inline h-3 w-3 transition-transform ${expandedMode === mode ? "rotate-90" : ""}`} />
                    </button>
                    {expandedMode === mode && <p className="text-xs text-gray-400 mt-2">{meta.how}</p>}
                  </Card>
                );
              })}
              {auxLoading && <p className="sm:col-span-3 text-xs text-gray-400 flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" />Loading Limit System settings…</p>}
              {wizardMode === 2 && !auxLoading && !wizardAuxReady && (
                <p className="sm:col-span-3 text-xs text-amber-300">
                  Could not load saved Limit System settings. Select Limit System again to retry before continuing.
                </p>
              )}
            </div>
          )}

          {wizardStep === 3 && wizardMode !== null && (
            <div className="py-3 space-y-3">
              <h3 className="text-base font-semibold text-white">
                {wizardMode === 2
                  ? wizardSubstep === 0 ? "Choose limit-tracked events" : "Choose instant-punishment events"
                  : "Choose protected events"}
              </h3>
              {wizardMode !== 2 && !premium && (
                <p className="text-xs text-amber-200/90">Free plan: choose one event or all 15.</p>
              )}
              {wizardMode !== 2 && !premium ? (
                <>
                  <Button variant="outline" onClick={() => setWizardEvents(Object.fromEntries(ANTINUKE_EVENTS.map((event) => [event.key, true])))}>
                    Select all events
                  </Button>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {ANTINUKE_EVENTS.map((event) => (
                      <label key={event.key} className="flex items-center gap-2 p-2 rounded border border-white/5 text-sm text-gray-200">
                        <Checkbox
                          checked={!!wizardEvents[event.key]}
                          disabled={!wizardEvents[event.key] && eventCount(wizardEvents) >= 1 && eventCount(wizardEvents) < ANTINUKE_EVENTS.length}
                          onCheckedChange={(checked) => setWizardEvents((previous) => {
                            const count = eventCount(previous);
                            const allOn = count === ANTINUKE_EVENTS.length;
                            if (checked === true && !allOn && count >= 1) return previous;
                            if (checked === false && allOn) {
                              return Object.fromEntries(ANTINUKE_EVENTS.map((item) => [item.key, false]));
                            }
                            return { ...previous, [event.key]: checked === true };
                          })}
                        />
                        {event.label}
                      </label>
                    ))}
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Current selection: {eventCount(wizardEvents) === ANTINUKE_EVENTS.length ? "all events" : `${eventCount(wizardEvents)} of 1 selected`}
                  </p>
                </>
              ) : wizardMode !== 2 ? (
                <EventCheckboxList events={wizardEvents} onToggle={(key, checked) => setWizardEvents((previous) => ({ ...previous, [key]: checked }))} />
              ) : wizardSubstep === 0 ? (
                <>
                  {!premium && (
                    <p className="text-xs text-amber-200/90">
                      Free plan: enable one event or all 10.
                    </p>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => setWizardEvents((previous) => ({
                      ...previous,
                      ...Object.fromEntries(ANTINUKE_EVENTS.map((event) => [
                        event.key,
                        LIMIT_EVENT_KEY_SET.has(event.key),
                      ])),
                    }))}
                  >
                    Enable all 10
                  </Button>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {LIMIT_EVENTS.map((event) => {
                      const selectedCount = LIMIT_EVENT_KEYS.filter((key) => wizardEvents[key]).length;
                      const checked = !!wizardEvents[event.eventKey];
                      const allSelected = selectedCount === LIMIT_EVENT_KEYS.length;
                      const overFreeLimit = !premium && !checked && selectedCount >= 1 && !allSelected;
                      return (
                        <label key={event.key} className="flex items-center gap-2 p-2 rounded border border-white/5 text-sm text-gray-200">
                          <Checkbox
                            checked={checked}
                            disabled={overFreeLimit}
                            onCheckedChange={(value) => setWizardEvents((previous) => {
                              const count = LIMIT_EVENT_KEYS.filter((key) => previous[key]).length;
                              const allOn = count === LIMIT_EVENT_KEYS.length;
                              if (!premium && value === true && !allOn && count >= 1) return previous;
                              if (!premium && value === false && allOn) {
                                return Object.fromEntries(ANTINUKE_EVENTS.map((item) => [item.key, false]));
                              }
                              return { ...previous, [event.eventKey]: value === true };
                            })}
                          />
                          {event.label}
                        </label>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-gray-500">
                    {LIMIT_EVENT_KEYS.filter((key) => wizardEvents[key]).length} of 10 tracked events selected
                  </p>
                </>
              ) : (
                <WizardInstantEvents
                  premium={premium}
                  data={wizardIp}
                  onChange={(key, checked) => {
                    setWizardIp((previous) => ({ ...previous, [key]: checked }));
                    setWizardIpOverrides((previous) => ({ ...previous, [key]: checked }));
                  }}
                />
              )}
            </div>
          )}

          {wizardStep === 4 && wizardMode !== null && (
            <div className="py-3 space-y-3 text-sm text-gray-300">
              <h3 className="text-base font-semibold text-white">Review and activate</h3>
              <p>Mode: <strong className={MODE_META[wizardMode].color}>{MODE_META[wizardMode].label}</strong></p>
              <p>{wizardMode === 2 ? "Limit-tracked events" : "Protected events"}: {wizardMode === 2
                ? `${LIMIT_EVENT_KEYS.filter((key) => wizardEvents[key]).length} of 10`
                : `${eventCount(wizardEvents)} of 15 events`}</p>
              {wizardMode === 2 && <p>Instant-punishment events: {instantEventCount(wizardIp)} selected</p>}
              <p>Activation saves these settings using the existing Antinuke endpoints.</p>
            </div>
          )}

          <DialogFooter className="gap-2 sm:justify-between">
            {wizardStep > 0 && <Button variant="ghost" disabled={wizardSaving} onClick={() => {
              if (wizardStep === 1) setWizardStep(0);
              else if (wizardStep === 2) setWizardStep(1);
              else if (wizardStep === 3 && wizardMode === 2 && wizardSubstep === 1) setWizardSubstep(0);
              else setWizardStep((step) => Math.max(0, step - 1));
            }}>Back</Button>}
            <div className="flex gap-2 sm:ml-auto">
              {wizardStep === 2 && <Button variant="ghost" disabled={wizardSaving} onClick={() => setWizardStep(3)}>Skip intro</Button>}
              {wizardStep === 3 && wizardMode === 2 && wizardSubstep === 1 && (
                <Button variant="ghost" disabled={wizardSaving} onClick={() => setWizardStep(4)}>Skip instant events</Button>
              )}
              {wizardStep < 4 ? (
                <Button
                  disabled={
                    wizardSaving ||
                    (wizardStep === 0 && (wizardMode === null || auxLoading || (wizardMode === 2 && !wizardAuxReady))) ||
                    (wizardStep === 1 && !roleAcknowledged) ||
                    (wizardStep === 3 && wizardMode === null)
                  }
                  onClick={() => {
                    if (wizardStep === 0) setWizardStep(1);
                    else if (wizardStep === 1) setWizardStep(2);
                    else if (wizardStep === 2) setWizardStep(3);
                    else advanceWizardEvents();
                  }}
                  className="bg-branding-purple hover:bg-branding-purple/90"
                >
                  Continue
                </Button>
              ) : (
                <Button disabled={wizardSaving || wizardMode === null} onClick={requestActivation} className="bg-gradient-to-r from-amber-500 to-red-500 text-white">
                  {wizardSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                  Activate Antinuke
                </Button>
              )}
            </div>
          </DialogFooter>
          </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ResourceSaveBar({
  dirty, saving, onSave, onDiscard, saveLabel,
}: {
  dirty: boolean; saving: boolean; onSave: () => void; onDiscard: () => void; saveLabel: string;
}) {
  return (
    <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
      {dirty ? (
        <span className="text-xs text-amber-400 flex items-center gap-1"><AlertTriangle className="h-3 w-3" />Unsaved changes</span>
      ) : (
        <span className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" />All saved</span>
      )}
      <div className="flex gap-2">
        {dirty && <Button variant="ghost" size="sm" className="text-xs text-gray-400" onClick={onDiscard} disabled={saving}>Discard</Button>}
        <Button size="sm" disabled={saving || !dirty} onClick={onSave} className="bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : null}{saving ? "Saving…" : saveLabel}
        </Button>
      </div>
    </div>
  );
}

function SetupProgress({
  mode, premium, step, complete,
}: {
  mode: AntinukeMode;
  premium: boolean;
  step: number;
  complete: boolean;
}) {
  const meta = MODE_META[mode];
  const steps = [
    "Checking permissions and Bravers' role hierarchy",
    mode === 2
      ? `Preparing ${premium ? "premium " : ""}Limit System thresholds`
      : `Preparing ${meta.label} protection rules`,
    `Enabling ${meta.label} and selected protection events`,
    "Verifying selected mode and active status",
    "Setup done - your server is protected",
  ];
  const progress = complete ? 100 : Math.round((step / (steps.length - 1)) * 100);

  return (
    <div className={`rounded-xl border ${premium ? "border-amber-400/30 bg-gradient-to-br from-amber-500/10 via-branding-purple/10 to-transparent" : `${meta.border} bg-gradient-to-br ${meta.bg}`} p-5`}>
      <div className="mb-5 flex items-center gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${premium ? "bg-amber-400/15" : "bg-white/5"} animate-pulse`}>
          {complete
            ? <CheckCircle2 className={`h-6 w-6 ${premium ? "text-amber-300" : meta.color}`} />
            : <Loader2 className={`h-5 w-5 animate-spin ${premium ? "text-amber-300" : meta.color}`} />}
        </div>
        <div>
          <p className={`text-sm font-semibold ${premium ? "text-amber-200" : "text-white"}`}>
            {complete ? "Setup complete" : `Configuring ${meta.label}`}
          </p>
          <p className="mt-0.5 text-xs text-gray-400">
            {premium ? "Premium protection" : "Secure setup"} · {meta.subtitle}
          </p>
        </div>
        {premium && <Sparkles className="ml-auto h-4 w-4 animate-pulse text-amber-300" />}
      </div>

      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-500 ${premium ? "bg-gradient-to-r from-amber-400 to-yellow-200" : mode === 2 ? "bg-gradient-to-r from-amber-500 to-orange-400" : mode === 1 ? "bg-gradient-to-r from-blue-500 to-cyan-400" : "bg-gradient-to-r from-red-500 to-orange-400"}`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="space-y-2.5">
        {steps.map((label, index) => {
          const done = complete || index < step;
          const active = !complete && index === step;
          return (
            <div key={label} className={`flex items-center gap-2.5 text-xs transition-colors ${done ? "text-emerald-300" : active ? "text-white" : "text-gray-500"}`}>
              {done
                ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                : active
                  ? <Loader2 className={`h-3.5 w-3.5 shrink-0 animate-spin ${premium ? "text-amber-300" : meta.color}`} />
                  : <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-current/40" />}
              <span className={active ? "animate-pulse" : undefined}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LockedPanel({
  icon: Icon, title, reason, action, onAction,
}: {
  icon: typeof Shield; title: string; reason: string; action: string; onAction: () => void;
}) {
  return (
    <Card className="p-8 bg-white/[0.02] border-white/5 text-center">
      <Icon className="h-8 w-8 text-amber-400/70 mx-auto mb-3" />
      <p className="text-sm font-semibold text-white mb-1">{title}</p>
      <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">{reason}</p>
      <Button size="sm" variant="outline" onClick={onAction} className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
        {action}
      </Button>
    </Card>
  );
}

function EventCheckboxList({
  events, keys = ANTINUKE_EVENTS.map((event) => event.key), onToggle,
}: {
  events: AntinukeEvents;
  keys?: readonly (keyof AntinukeEvents)[];
  onToggle: (key: keyof AntinukeEvents, checked: boolean) => void;
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-2">
      {ANTINUKE_EVENTS.filter((event) => keys.includes(event.key)).map((event) => (
        <label key={event.key} className="flex items-center gap-2 p-2 rounded border border-white/5 text-sm text-gray-200">
          <Checkbox checked={!!events[event.key]} onCheckedChange={(checked) => onToggle(event.key, checked === true)} />
          {event.label}
        </label>
      ))}
    </div>
  );
}

function InstantEventGroup({
  events, data, saving, onToggle, title,
}: {
  events: readonly { key: keyof InstantEventsConfig; label: string; desc: string }[];
  data: InstantEventsConfig;
  saving: boolean;
  onToggle: (key: keyof InstantEventsConfig, checked: boolean) => void;
  title: string;
}) {
  return (
    <Card className="p-4 bg-white/[0.02] border-white/5">
      <div className="flex items-center gap-2 mb-4"><Zap className="h-4 w-4 text-emerald-400" /><h3 className="text-sm font-semibold text-white">{title}</h3></div>
      <div className="space-y-2">
        {events.map((event) => (
          <div key={event.key} className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] border border-white/5">
            <div><span className="text-sm text-white">{event.label}</span><p className="text-[10px] text-gray-500 mt-0.5">{event.desc}</p></div>
            <Switch checked={!!data[event.key]} disabled={saving} onCheckedChange={(checked) => onToggle(event.key, checked)} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function WizardInstantEvents({
  premium, data, onChange,
}: {
  premium: boolean;
  data: InstantEventsConfig;
  onChange: (key: keyof InstantEventsConfig, checked: boolean) => void;
}) {
  return (
    <div className="space-y-2">
      {[...IP_EVENTS_FREE, ...IP_EVENTS_PREMIUM].map((event) => {
        const locked = !premium && IP_EVENTS_PREMIUM.some((premiumEvent) => premiumEvent.key === event.key);
        return (
          <div key={event.key} className={`flex items-center justify-between p-2 rounded border border-white/5 ${locked ? "opacity-50" : ""}`}>
            <div><span className="text-sm text-white">{event.label} {locked && <Lock className="inline h-3 w-3 text-amber-400" />}</span><p className="text-[10px] text-gray-500">{event.desc}</p></div>
            <Switch checked={!!data[event.key]} disabled={locked} onCheckedChange={(checked) => onChange(event.key, checked)} />
          </div>
        );
      })}
      {!premium && <p className="text-xs text-amber-300 flex items-center gap-1"><Info className="h-3 w-3" />Premium instant events are shown locked.</p>}
    </div>
  );
}
