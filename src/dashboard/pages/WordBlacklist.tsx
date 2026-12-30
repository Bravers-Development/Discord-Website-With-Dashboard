import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { toast } from "sonner";
import { AlertTriangle, Ban, Info, Loader2, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ServerLayout from "../ServerLayout";
import { BotApiError, dashApi } from "../api";
import { useGuild, useGuildAccess } from "../hooks";
import type { BlacklistWordsConfig, ServerChannel, ServerRole } from "../types";

interface BlacklistState extends BlacklistWordsConfig {
  guildId: string | null;
  loaded: boolean;
  loading: boolean;
  saving: boolean;
  error: string | null;
  retryIn: number | null;
}

const EMPTY_BLACKLIST: BlacklistWordsConfig = {
  words: [],
  ruleActive: false,
  maxWords: 100,
  wordCount: 0,
  exemptRoleIds: [],
  exemptChannelIds: [],
};

function getErrorMessage(error: unknown, action: "load" | "add" | "remove" | "reset" | "bypass"): string {
  if (error instanceof BotApiError) {
    if (error.status === 409 && action === "add") return "This word is already blacklisted.";
    if (error.status === 404 && action === "remove") return "This word is no longer in the blacklist.";
    if (error.status === 404 && action === "load") {
      return error.message || "The bot is not connected to this server or the blacklist API is unavailable.";
    }
    if (error.status === 404 && action === "bypass") {
      return error.message || "Add at least one word before managing exemptions.";
    }
    if (error.status === 403) {
      if (/blacklist is full/i.test(error.message)) {
        return "Blacklist is full (100 words maximum). Remove a word before adding another.";
      }
      if (/bot lacks manage guild permission/i.test(error.message)) {
        return "Bravers needs the Manage Guild permission to manage AutoMod rules.";
      }
      return "You need Administrator permission to manage the word blacklist.";
    }
    return error.message || "The request could not be completed. Please try again.";
  }

  if (error instanceof Error && error.message === "BOT_API_OFFLINE") {
    return "Bot is currently offline.";
  }
  if (error instanceof TypeError) {
    return "Failed to connect. Check your internet and try again.";
  }
  return action === "load"
    ? "Could not load the word blacklist. Please try again."
    : "The request could not be completed. Please try again.";
}

function getRetryDelay(error: unknown, attempt: number): number | null {
  if (error instanceof BotApiError) {
    if (error.status === 429) {
      const retryAfter = error.retryAfter ? Number(error.retryAfter) : NaN;
      return Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.ceil(retryAfter)
        : 60;
    }
    if (error.status < 500) return null;
  } else if (
    !(error instanceof TypeError) &&
    !(error instanceof Error && error.message === "BOT_API_OFFLINE")
  ) {
    return null;
  }

  return Math.min(60, 5 * (2 ** Math.min(attempt, 4)));
}

function sortWords(words: string[]): string[] {
  return [...words].sort((left, right) => left.localeCompare(right));
}

function isBlacklistWordsConfig(value: unknown): value is BlacklistWordsConfig {
  if (typeof value !== "object" || value === null) return false;
  const config = value as Record<string, unknown>;
  return (
    Array.isArray(config.words) &&
    config.words.every((word) => typeof word === "string") &&
    (config.ruleActive === undefined || typeof config.ruleActive === "boolean") &&
    (config.maxWords === undefined ||
      (typeof config.maxWords === "number" && Number.isInteger(config.maxWords) && config.maxWords >= 0)) &&
    (config.wordCount === undefined ||
      (typeof config.wordCount === "number" && Number.isInteger(config.wordCount) && config.wordCount >= 0)) &&
    (config.exemptRoleIds === undefined ||
      (Array.isArray(config.exemptRoleIds) && config.exemptRoleIds.every((id) => typeof id === "string"))) &&
    (config.exemptChannelIds === undefined ||
      (Array.isArray(config.exemptChannelIds) && config.exemptChannelIds.every((id) => typeof id === "string")))
  );
}

function isBlacklistBypassConfig(value: unknown): value is { exemptRoleIds: string[]; exemptChannelIds: string[] } {
  if (typeof value !== "object" || value === null) return false;
  const config = value as Record<string, unknown>;
  return (
    Array.isArray(config.exemptRoleIds) &&
    config.exemptRoleIds.every((id) => typeof id === "string") &&
    Array.isArray(config.exemptChannelIds) &&
    config.exemptChannelIds.every((id) => typeof id === "string")
  );
}

function isNamedIdList(value: unknown): value is Array<{ id: string; name: string }> {
  return Array.isArray(value) &&
    value.every((item) =>
      typeof item === "object" &&
      item !== null &&
      typeof item.id === "string" &&
      typeof item.name === "string"
    );
}

export default function WordBlacklist() {
  const { guildId } = useParams<{ guildId: string }>();
  const guild = useGuild(guildId);
  const { access } = useGuildAccess(guildId);
  const [state, setState] = useState<BlacklistState>({
    ...EMPTY_BLACKLIST,
    guildId: null,
    loaded: false,
    loading: true,
    saving: false,
    error: null,
    retryIn: null,
  });
  const retryAttempt = useRef(0);
  const loadingGuildId = useRef<string | null>(null);
  const mutationInFlight = useRef(false);
  const [roles, setRoles] = useState<Array<Pick<ServerRole, "id" | "name">>>([]);
  const [channels, setChannels] = useState<Array<Pick<ServerChannel, "id" | "name" | "type">>>([]);
  const [bypassOpen, setBypassOpen] = useState(false);
  const [bypassOptionsLoaded, setBypassOptionsLoaded] = useState(false);
  const [bypassLoading, setBypassLoading] = useState(false);
  const [roleToAdd, setRoleToAdd] = useState("");
  const [channelToAdd, setChannelToAdd] = useState("");
  const [wordInput, setWordInput] = useState("");
  const [pendingWord, setPendingWord] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const load = useCallback(async () => {
    if (!guildId || !access?.isAdmin) return;
    if (loadingGuildId.current === guildId) return;
    loadingGuildId.current = guildId;
    setState((current) => ({ ...current, guildId, loading: true, error: null, retryIn: null }));
    try {
      const response: unknown = await dashApi.getBlacklistWords(guildId);
      if (!isBlacklistWordsConfig(response)) {
        throw new Error("The blacklist response was invalid. Refresh the page or contact support.");
      }
      const blacklist: BlacklistWordsConfig = {
        words: sortWords(response.words),
        ruleActive: response.ruleActive ?? false,
        maxWords: response.maxWords ?? EMPTY_BLACKLIST.maxWords,
        wordCount: response.wordCount ?? response.words.length,
        exemptRoleIds: response.exemptRoleIds ?? [],
        exemptChannelIds: response.exemptChannelIds ?? [],
      };
      setState({
        ...blacklist,
        guildId,
        loaded: true,
        loading: false,
        saving: false,
        error: null,
        retryIn: null,
      });
      retryAttempt.current = 0;
    } catch (error: unknown) {
      const retryIn = getRetryDelay(error, retryAttempt.current);
      if (retryIn !== null) retryAttempt.current += 1;
      setState((current) => ({
        ...current,
        guildId,
        loaded: false,
        loading: false,
        error: getErrorMessage(error, "load"),
        retryIn,
      }));
    } finally {
      if (loadingGuildId.current === guildId) loadingGuildId.current = null;
    }
  }, [access?.isAdmin, guildId]);

  useEffect(() => {
    if (!access?.isAdmin) return;
    void load();
  }, [access?.isAdmin, load]);

  useEffect(() => {
    setBypassOpen(false);
    setBypassOptionsLoaded(false);
    setBypassLoading(false);
    setRoles([]);
    setChannels([]);
    setRoleToAdd("");
    setChannelToAdd("");
  }, [guildId]);

  useEffect(() => {
    if (state.retryIn === null) return;
    if (state.retryIn <= 0) {
      void load();
      return;
    }

    const timer = window.setTimeout(() => {
      setState((current) => ({
        ...current,
        retryIn: current.retryIn === null ? null : current.retryIn - 1,
      }));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [load, state.retryIn]);

  const openBypassManager = async () => {
    setBypassOpen(true);
    if (bypassOptionsLoaded || bypassLoading || !guildId) return;
    setBypassLoading(true);
    try {
      const [bypassResponse, rolesResponse, channelsResponse]: [unknown, unknown, unknown] = await Promise.all([
        dashApi.getBlacklistBypass(guildId),
        dashApi.getGuildRoles(guildId),
        dashApi.getGuildChannels(guildId),
      ]);
      if (!isBlacklistBypassConfig(bypassResponse)) {
        throw new Error("The blacklist exemptions response was invalid.");
      }
      if (
        !isNamedIdList(rolesResponse) ||
        !Array.isArray(channelsResponse) ||
        !channelsResponse.every((channel) =>
          typeof channel === "object" &&
          channel !== null &&
          typeof channel.id === "string" &&
          typeof channel.name === "string" &&
          typeof channel.type === "number"
        )
      ) {
        throw new Error("The server roles or channels response was invalid.");
      }
      setState((current) => ({
        ...current,
        exemptRoleIds: bypassResponse.exemptRoleIds,
        exemptChannelIds: bypassResponse.exemptChannelIds,
      }));
      setRoles(rolesResponse);
      setChannels(channelsResponse);
      setBypassOptionsLoaded(true);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "bypass");
      setState((current) => ({ ...current, error: message }));
      toast.error(message);
    } finally {
      setBypassLoading(false);
    }
  };

  const changeBypass = async (kind: "role" | "channel", id: string, add: boolean) => {
    if (!guildId || mutationInFlight.current || state.saving) return;
    mutationInFlight.current = true;
    setState((current) => ({ ...current, saving: true, error: null }));
    try {
      if (kind === "role") {
        if (add) await dashApi.addBlacklistBypassRole(guildId, id);
        else await dashApi.removeBlacklistBypassRole(guildId, id);
        setState((current) => ({
          ...current,
          exemptRoleIds: add
            ? [...new Set([...current.exemptRoleIds, id])]
            : current.exemptRoleIds.filter((roleId) => roleId !== id),
          saving: false,
        }));
        if (add) setRoleToAdd("");
      } else {
        if (add) await dashApi.addBlacklistBypassChannel(guildId, id);
        else await dashApi.removeBlacklistBypassChannel(guildId, id);
        setState((current) => ({
          ...current,
          exemptChannelIds: add
            ? [...new Set([...current.exemptChannelIds, id])]
            : current.exemptChannelIds.filter((channelId) => channelId !== id),
          saving: false,
        }));
        if (add) setChannelToAdd("");
      }
      toast.success(`${kind === "role" ? "Role" : "Channel"} exemption ${add ? "added" : "removed"}`);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "bypass");
      setState((current) => ({ ...current, saving: false, error: message }));
      toast.error(message);
    } finally {
      mutationInFlight.current = false;
    }
  };

  const addWord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutationInFlight.current || state.saving) return;
    const word = wordInput.trim().toLowerCase();
    if (!word) {
      setState((current) => ({ ...current, error: "Enter a word to add." }));
      return;
    }
    if (/\s/.test(word)) {
      setState((current) => ({ ...current, error: "Words cannot contain spaces." }));
      return;
    }
    if (word.length > 100) {
      setState((current) => ({ ...current, error: "Word must be 100 characters or fewer." }));
      return;
    }
    if (state.words.includes(word)) {
      setState((current) => ({ ...current, error: "This word is already blacklisted." }));
      return;
    }
    if (!guildId) return;

    const previous = state;
    mutationInFlight.current = true;
    setState((current) => ({
      ...current,
      words: sortWords([...current.words, word]),
      wordCount: current.wordCount + 1,
      ruleActive: true,
      saving: true,
      error: null,
    }));
    try {
      const result = await dashApi.addBlacklistWord(guildId, word);
      setState((current) => ({ ...current, wordCount: result.wordCount, saving: false }));
      setWordInput("");
      toast.success(`"${word}" added to blacklist`);
    } catch (error: unknown) {
      setState((current) => ({ ...previous, saving: false, error: getErrorMessage(error, "add") }));
      toast.error(getErrorMessage(error, "add"));
    } finally {
      mutationInFlight.current = false;
    }
  };

  const removeWord = async () => {
    if (!guildId || !pendingWord || mutationInFlight.current || state.saving) return;
    const word = pendingWord;
    const previous = state;
    mutationInFlight.current = true;
    setPendingWord(null);
    setState((current) => ({
      ...current,
      words: current.words.filter((item) => item !== word),
      wordCount: Math.max(0, current.wordCount - 1),
      saving: true,
      error: null,
    }));
    try {
      const result = await dashApi.removeBlacklistWord(guildId, word);
      setState((current) => ({ ...current, wordCount: result.wordCount, saving: false }));
      toast.success(`"${word}" removed`);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "remove");
      setState((current) => ({ ...previous, saving: false, error: message }));
      toast.error(message);
    } finally {
      mutationInFlight.current = false;
    }
  };

  const resetWords = async () => {
    if (!guildId || state.wordCount === 0 || mutationInFlight.current || state.saving) return;
    const previous = state;
    mutationInFlight.current = true;
    setResetOpen(false);
    setState((current) => ({
      ...current,
      words: [],
      wordCount: 0,
      saving: true,
      error: null,
    }));
    try {
      const result = await dashApi.resetBlacklistWords(guildId);
      setState((current) => ({ ...current, wordCount: 0, saving: false }));
      toast.success(`Blacklist cleared (${result.removed} ${result.removed === 1 ? "word" : "words"} removed)`);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "reset");
      setState((current) => ({ ...previous, saving: false, error: message }));
      toast.error(message);
    } finally {
      mutationInFlight.current = false;
    }
  };

  if (!guild || !access?.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0914] p-4">
        <Helmet>
          <title>Word Blacklist | Bravers Dashboard</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <Card className="w-full max-w-lg border-amber-500/20 bg-amber-500/[0.06] p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h1 className="text-sm font-semibold text-white">Administrator permission required</h1>
              <p className="mt-1 text-xs text-gray-400">You need Administrator permission to manage the word blacklist.</p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (state.guildId !== guildId || (!state.loaded && state.loading)) {
    return (
      <ServerLayout>
        <Helmet>
          <title>Word Blacklist · {guild.name} | Bravers Dashboard</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <Card className="flex items-center justify-center gap-3 border-white/[0.07] bg-white/[0.02] p-10 text-sm text-gray-400">
          <Loader2 className="h-5 w-5 animate-spin text-branding-purple" />
          Loading blacklist settings…
        </Card>
      </ServerLayout>
    );
  }

  return (
    <ServerLayout>
      <Helmet>
        <title>Word Blacklist · {guild.name} | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-700 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
            <Ban className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Word Blacklist</h1>
            <p className="mt-1 text-xs text-gray-400">Powered by Discord AutoMod · zero performance impact</p>
          </div>
        </div>
        {state.loaded && (
          <div className="flex flex-wrap gap-2">
            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              state.ruleActive
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-white/10 bg-white/[0.03] text-gray-400"
            }`}>
              {state.ruleActive ? "● Active" : "● Not created yet"}
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-semibold text-gray-300">
              {state.wordCount} / {state.maxWords} words
            </span>
          </div>
        )}
      </header>

      {state.error && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/25 bg-red-500/[0.08] p-3 text-xs text-red-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span className="flex-1">{state.error}</span>
          {!state.loaded && !state.loading && (
            state.retryIn !== null
              ? <span role="status" className="shrink-0 text-red-200">Retrying in {state.retryIn}s</span>
              : <Button variant="ghost" size="sm" onClick={() => void load()} className="h-7 px-2 text-red-200 hover:bg-red-500/10">
                  Retry
                </Button>
          )}
        </div>
      )}

      {state.loading ? (
        <Card className="flex items-center justify-center gap-3 border-white/[0.07] bg-white/[0.02] p-10 text-sm text-gray-400">
          <Loader2 className="h-5 w-5 animate-spin text-branding-purple" />
          Loading blacklist…
        </Card>
      ) : !state.loaded ? null : (
        <>
          <Card className="mb-4 border-white/[0.07] bg-gradient-to-br from-white/[0.035] to-transparent p-4 sm:p-5">
            <div className="mb-3">
              <h2 className="text-sm font-semibold text-white">Add a word</h2>
              <p className="mt-1 text-xs text-gray-500">Matching words are blocked by Discord’s native AutoMod.</p>
            </div>
            {state.wordCount >= state.maxWords ? (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.06] p-3 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>Blacklist is full ({state.wordCount}/{state.maxWords}). Remove a word before adding a new one.</span>
              </div>
            ) : (
              <form onSubmit={(event) => void addWord(event)} className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={wordInput}
                  onChange={(event) => {
                    setWordInput(event.target.value);
                    setState((current) => ({ ...current, error: null }));
                  }}
                  placeholder="Type a word and press Add…"
                  maxLength={200}
                  disabled={state.saving}
                  aria-label="Word to blacklist"
                  className="border-white/10 bg-branding-dark/60 text-white placeholder:text-gray-600"
                />
                <Button type="submit" disabled={state.saving || !wordInput.trim()} className="bg-branding-purple text-white hover:bg-branding-purple/90 sm:min-w-24">
                  {state.saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  <span className="ml-1.5">Add</span>
                </Button>
              </form>
            )}
          </Card>

          <Card className="mb-4 border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Blocked words</h2>
                <p className="mt-1 text-xs text-gray-500">Words are matched case-insensitively.</p>
              </div>
              {state.saving && <Loader2 className="h-4 w-4 animate-spin text-branding-purple" aria-label="Saving blacklist" />}
            </div>
            {state.words.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-black/10 px-4 py-8 text-center">
                <Ban className="mx-auto h-6 w-6 text-gray-600" />
                <p className="mt-2 text-sm font-medium text-gray-300">No words blacklisted yet.</p>
                <p className="mt-1 text-xs text-gray-500">Add your first word above.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {state.words.map((word) => (
                  <span key={word} className="inline-flex max-w-full items-center gap-2 rounded-lg border border-white/[0.08] bg-black/15 py-1 pl-3 pr-1 text-xs text-gray-200">
                    <span className="break-all">{word}</span>
                    <button
                      type="button"
                      onClick={() => setPendingWord(word)}
                      disabled={state.saving}
                      aria-label={`Remove ${word}`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-gray-500 transition hover:bg-red-500/15 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Card>

          <Card className="mb-4 border-blue-500/15 bg-blue-500/[0.04] p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xs font-semibold text-blue-100">Exempt roles and channels</h2>
                    <p className="mt-1 text-[11px] text-gray-400">Exemptions bypass the blacklist. Discord supports role and channel exemptions.</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!state.ruleActive || bypassLoading}
                    onClick={() => bypassOpen ? setBypassOpen(false) : void openBypassManager()}
                    className="h-8 border-blue-400/20 text-blue-100 hover:bg-blue-400/10"
                  >
                    {bypassLoading && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
                    {bypassOpen ? "Close manager" : "Manage exemptions"}
                  </Button>
                </div>
                {!state.ruleActive && (
                  <p className="mt-2 text-[11px] text-amber-300">Add a blacklisted word first to create the AutoMod rule and manage exemptions.</p>
                )}

                {(state.exemptRoleIds.length > 0 || state.exemptChannelIds.length > 0) && (
                  <div className="mt-3 space-y-3">
                    {state.exemptRoleIds.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-blue-200/70">Roles</p>
                        <div className="flex flex-wrap gap-1.5">
                          {state.exemptRoleIds.map((roleId) => {
                            const role = roles.find((item) => item.id === roleId);
                            return (
                              <span key={roleId} className="inline-flex items-center gap-1 rounded-full border border-blue-400/15 bg-blue-400/[0.06] py-1 pl-2.5 pr-1 text-[10px] text-blue-100">
                                {role ? `@${role.name}` : `Role ${roleId}`}
                                {bypassOpen && (
                                  <button
                                    type="button"
                                    aria-label={`Remove ${role?.name ?? roleId} exemption`}
                                    disabled={state.saving}
                                    onClick={() => void changeBypass("role", roleId, false)}
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-blue-200/60 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-40"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {state.exemptChannelIds.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-blue-200/70">Channels</p>
                        <div className="flex flex-wrap gap-1.5">
                          {state.exemptChannelIds.map((channelId) => {
                            const channel = channels.find((item) => item.id === channelId);
                            return (
                              <span key={channelId} className="inline-flex items-center gap-1 rounded-full border border-blue-400/15 bg-blue-400/[0.06] py-1 pl-2.5 pr-1 text-[10px] text-blue-100">
                                {channel ? `#${channel.name}` : `Channel ${channelId}`}
                                {bypassOpen && (
                                  <button
                                    type="button"
                                    aria-label={`Remove ${channel?.name ?? channelId} exemption`}
                                    disabled={state.saving}
                                    onClick={() => void changeBypass("channel", channelId, false)}
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-blue-200/60 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-40"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {bypassOpen && (
                  <div className="mt-4 grid gap-3 border-t border-blue-400/10 pt-4 md:grid-cols-2">
                    <div className="flex min-w-0 gap-2">
                      <Select value={roleToAdd || "none"} onValueChange={(value) => setRoleToAdd(value === "none" ? "" : value)}>
                        <SelectTrigger aria-label="Role to exempt" className="h-9 min-w-0 flex-1 border-white/10 bg-branding-dark/60 text-xs">
                          <SelectValue placeholder="Choose a role…" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Choose a role…</SelectItem>
                          {roles.filter((role) => !state.exemptRoleIds.includes(role.id)).map((role) => (
                            <SelectItem key={role.id} value={role.id}>@{role.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        size="sm"
                        disabled={!roleToAdd || state.saving}
                        onClick={() => void changeBypass("role", roleToAdd, true)}
                        className="h-9 bg-branding-purple text-white hover:bg-branding-purple/90"
                      >
                        Add role
                      </Button>
                    </div>
                    <div className="flex min-w-0 gap-2">
                      <Select value={channelToAdd || "none"} onValueChange={(value) => setChannelToAdd(value === "none" ? "" : value)}>
                        <SelectTrigger aria-label="Channel to exempt" className="h-9 min-w-0 flex-1 border-white/10 bg-branding-dark/60 text-xs">
                          <SelectValue placeholder="Choose a channel…" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Choose a channel…</SelectItem>
                          {channels.filter((channel) => channel.type !== 4 && !state.exemptChannelIds.includes(channel.id)).map((channel) => (
                            <SelectItem key={channel.id} value={channel.id}>#{channel.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        size="sm"
                        disabled={!channelToAdd || state.saving}
                        onClick={() => void changeBypass("channel", channelToAdd, true)}
                        className="h-9 bg-branding-purple text-white hover:bg-branding-purple/90"
                      >
                        Add channel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card className="border-red-500/20 bg-red-500/[0.035] p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
                <Trash2 className="h-4 w-4 text-red-300" />
              </div>
              <div className="flex-1">
                <h2 className="text-sm font-semibold text-red-100">Danger zone</h2>
                <p className="mt-1 text-xs text-gray-400">Reset blacklist</p>
                <p className="mt-1 text-[11px] text-gray-500">Remove all {state.wordCount} blacklisted {state.wordCount === 1 ? "word" : "words"}. The AutoMod rule stays active.</p>
              </div>
              <Button
                variant="outline"
                onClick={() => setResetOpen(true)}
                disabled={state.wordCount === 0 || state.saving}
                className="border-red-500/30 text-red-200 hover:bg-red-500/10 hover:text-white"
              >
                <RotateCcw className="mr-2 h-4 w-4" /> Reset all words
              </Button>
            </div>
          </Card>

          <p className="mt-4 text-center text-[11px] text-gray-500">
            You can also manage the word blacklist directly in Discord with <code className="text-gray-300">?blacklistword help</code>.
          </p>
        </>
      )}

      <AlertDialog open={pendingWord !== null} onOpenChange={(open) => !open && setPendingWord(null)}>
        <AlertDialogContent className="border-white/10 bg-[#100d20] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this word?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Remove “{pendingWord}” from the blacklist?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-gray-300 hover:bg-white/5">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void removeWord()} className="bg-red-600 text-white hover:bg-red-500">
              Remove word
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent className="border-white/10 bg-[#100d20] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Clear blacklist?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This will permanently remove all {state.wordCount} blacklisted {state.wordCount === 1 ? "word" : "words"}. The AutoMod rule will remain active so you can add words again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-gray-300 hover:bg-white/5">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void resetWords()} className="bg-red-600 text-white hover:bg-red-500">
              Yes, clear all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ServerLayout>
  );
}
