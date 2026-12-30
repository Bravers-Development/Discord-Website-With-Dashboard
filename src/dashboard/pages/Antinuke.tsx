import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { AlertTriangle, Bolt, Loader2, Lock, Settings2, Shield, SlidersHorizontal, Zap } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import ServerLayout from "../ServerLayout";
import { ANTINUKE_LIMIT_EVENT_KEYS, DISCORD_CLIENT_ID } from "../config";
import { useGuild, useIsPremium } from "../hooks";
import { dashApi, getBotApiErrorMessage } from "../api";
import type { AntinukeConfig, AntinukeMode } from "../types";
import AntinukeSettings from "./AntinukeSettings";
import AntinukeAccess from "./AntinukeAccess";
import ProductionModeSettings from "./ProductionModeSettings";

export default function Antinuke() {
  const { guildId } = useParams<{ guildId: string }>();
  const guild = useGuild(guildId);
  const { premium, limits } = useIsPremium(guildId);
  const { user } = useAuth();
  const [config, setConfig] = useState<AntinukeConfig | null>(null);
  const [currentMode, setCurrentMode] = useState<AntinukeMode>(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [enableOpen, setEnableOpen] = useState(false);
  const [antinukeAccess, setAntinukeAccess] = useState<boolean | null>(null);
  const hasConfigRef = useRef(false);
  const loadedGuildRef = useRef(guildId);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    if (!guildId || !user?.id) return;
    let active = true;
    setAntinukeAccess(null);
    if (guild?.owner) {
      setAntinukeAccess(true);
      return () => { active = false; };
    }

    void dashApi.getGuildMembers(guildId).then((members) => {
      if (!active) return;
      const actor = members.find((member) => member.id === user.id);
      const bot = members.find((member) => member.id === DISCORD_CLIENT_ID);
      const actorRank = Number(actor?.rank);
      const botRank = Number(bot?.rank);
      setAntinukeAccess(
        Number.isFinite(actorRank) &&
        Number.isFinite(botRank) &&
        actorRank > botRank || !!config?.extraOwnerIds.includes(user.id),
      );
    }).catch((error: unknown) => {
      if (!active) return;
      toast.error(getBotApiErrorMessage(error, "Could not verify your Antinuke permissions."));
      setAntinukeAccess(!!config?.extraOwnerIds.includes(user.id));
    });

    return () => { active = false; };
  }, [guildId, guild?.owner, user?.id, config?.extraOwnerIds]);

  useEffect(() => {
    if (!guildId) return;
    let active = true;
    if (loadedGuildRef.current !== guildId) {
      loadedGuildRef.current = guildId;
      hasConfigRef.current = false;
      setConfig(null);
    }
    if (!hasConfigRef.current) setLoading(true);
    setLoadError(null);

    Promise.allSettled([
      dashApi.getAntinuke(guildId),
      dashApi.getAntinukeMode(guildId),
    ]).then(([configResult, modeResult]) => {
      if (!active) return;

      if (configResult.status === "fulfilled") {
        hasConfigRef.current = true;
        setConfig(configResult.value);
      } else {
        const message = getBotApiErrorMessage(configResult.reason, "Failed to load Antinuke settings.");
        toast.error(message);
        if (!hasConfigRef.current) setLoadError(message);
      }

      if (modeResult.status === "fulfilled") {
        setCurrentMode(modeResult.value.mode as AntinukeMode);
      } else {
        toast.error(getBotApiErrorMessage(modeResult.reason, "Failed to load Antinuke mode."));
      }
      setLoading(false);
    });

    return () => { active = false; };
  }, [guildId, reloadKey]);

  const enabledCount = config
    ? (currentMode === 2
        ? ANTINUKE_LIMIT_EVENT_KEYS.filter((key) => config.events[key]).length
        : Object.values(config.events).filter(Boolean).length)
    : 0;

  if (!config) {
    return (
      <ServerLayout>
        <Helmet>
          <title>Antinuke · {guild?.name} | Bravers Dashboard</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="mx-auto max-w-xl py-12 px-4">
          <Card className="p-6 bg-white/[0.02] border-white/5 text-center">
            {loading ? (
              <Loader2 className="h-8 w-8 text-branding-purple animate-spin mx-auto mb-3" />
            ) : (
              <AlertTriangle className="h-8 w-8 text-amber-400 mx-auto mb-3" />
            )}
            <h2 className="text-lg font-bold text-white mb-2">
              {loading ? "Loading Antinuke Settings" : "Antinuke settings unavailable"}
            </h2>
            {loadError && <p className="text-sm text-gray-400 mb-5">{loadError}</p>}
            {!loading && (
              <Button onClick={refresh} className="bg-branding-purple hover:bg-branding-purple/90">
                Try again
              </Button>
            )}
          </Card>
        </div>
      </ServerLayout>
    );
  }

  return (
    <ServerLayout>
      <Helmet>
        <title>Antinuke · {guild?.name} | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl ${
            premium
              ? "bg-gradient-to-br from-amber-300 to-yellow-600 shadow-[0_0_20px_rgba(251,191,36,0.25)]"
              : currentMode === 2
                ? "bg-gradient-to-br from-amber-500 to-orange-600 shadow-[0_0_20px_rgba(245,158,11,0.25)]"
                : currentMode === 1
                  ? "bg-gradient-to-br from-blue-500 to-cyan-600 shadow-[0_0_20px_rgba(59,130,246,0.25)]"
                  : "bg-gradient-to-br from-red-500 to-rose-700 shadow-[0_0_20px_rgba(239,68,68,0.3)]"
          } flex items-center justify-center`}>
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-white">
              Antinuke
              {premium && <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-300">Premium</span>}
            </h1>
            <p className="text-xs text-gray-400">
              Lock your server down. {enabledCount > 0 ? `${enabledCount} events armed.` : "No events enabled."}
              {config.enabled && <span className="ml-2 text-emerald-400 font-semibold">· Active</span>}
              {currentMode === 2 && <span className="ml-2 text-amber-400 font-semibold">· Limit System</span>}
            </p>
          </div>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
          config.enabled
            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
            : "bg-white/5 text-gray-400 border-white/10"
        }`}>
          {config.enabled ? "✓ Active" : "Disabled"}
        </span>
      </div>

      {antinukeAccess === null ? (
        <Card className="mb-4 flex items-center gap-3 border-white/10 bg-white/[0.02] p-4 text-sm text-gray-300">
          <Loader2 className="h-4 w-4 animate-spin text-branding-purple" />
          Checking your server role hierarchy…
        </Card>
      ) : !antinukeAccess ? (
        <Card className="mb-4 border-amber-500/20 bg-amber-500/[0.06] p-5">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">Antinuke settings are read-only</h2>
              <p className="mt-1 text-xs leading-relaxed text-gray-400">
                Only the server owner or a member whose highest role is above Bravers can change Antinuke settings.
              </p>
            </div>
          </div>
        </Card>
      ) : (
      <Tabs defaultValue="events" className="w-full">
        <TabsList className="bg-white/5 border border-white/5 mb-1 flex-wrap h-auto gap-0.5 p-1">
          <TabsTrigger value="mode" className="text-xs">
            <Settings2 className="h-3.5 w-3.5 mr-1.5" />Mode
            {!config.enabled && <Lock className="h-3 w-3 ml-1.5 text-amber-400" />}
          </TabsTrigger>
          <TabsTrigger value="events" className="text-xs">Events</TabsTrigger>
          <TabsTrigger value="limits" className="text-xs">
            <Bolt className="h-3.5 w-3.5 mr-1.5" />Limit System
            {!config.enabled && <Lock className="h-3 w-3 ml-1.5 text-amber-400" />}
          </TabsTrigger>
          <TabsTrigger value="instant" className="text-xs">
            <Zap className="h-3.5 w-3.5 mr-1.5" />Instant Punishment
            {!config.enabled && <Lock className="h-3 w-3 ml-1.5 text-amber-400" />}
          </TabsTrigger>
          <TabsTrigger value="production" className="text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" />Production
          </TabsTrigger>
          <TabsTrigger value="whitelist" className="text-xs">
            Whitelist
            {config.whitelist.length > 0 && (
              <span className="ml-1.5 text-[10px] bg-branding-purple/30 text-branding-purple px-1.5 py-0.5 rounded-full">
                {config.whitelist.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="extraowners" className="text-xs">
            Extra Owners
            {config.extraOwnerIds.length > 0 && (
              <span className="ml-1.5 text-[10px] bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded-full">
                {config.extraOwnerIds.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <AntinukeSettings
          guildId={guildId}
          config={config}
          currentMode={currentMode}
          premium={premium}
          onRefresh={refresh}
          enableOpen={enableOpen}
          setEnableOpen={setEnableOpen}
        />
        <AntinukeAccess
          guildId={guildId}
          config={config}
          limits={limits}
          onRefresh={refresh}
        />
        <TabsContent value="production" className="mt-4">
          <ProductionModeSettings guildId={guildId} currentMode={currentMode} isOwner={Boolean(guild?.owner)} premium={premium} />
        </TabsContent>
      </Tabs>
      )}
    </ServerLayout>
  );
}
