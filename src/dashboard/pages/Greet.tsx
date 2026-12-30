import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  MessageSquareHeart, Variable, Eye, Lock, Crown, Loader2,
  Palette, Plus, Hash, Image as ImageIcon, AlertTriangle,
} from "lucide-react";
import ServerLayout from "../ServerLayout";
import { UnsavedChangesBar } from "../UnsavedChangesBar";
import { dashApi } from "../api";
import { useIsPremium } from "../hooks";
import { GREET_TEMPLATES } from "../config";
import { useEditableConfig } from "../useUnsavedChanges";
import type { GreetConfig, GreetSlot, ServerChannel } from "../types";

const VARIABLES: Array<{ key: string; desc: string }> = [
  { key: "{user}", desc: "Mentions the user" },
  { key: "{user_avatar}", desc: "Avatar URL" },
  { key: "{user_name}", desc: "Username" },
  { key: "{user_id}", desc: "User ID" },
  { key: "{user_nick}", desc: "Server nickname" },
  { key: "{user_joindate}", desc: "Server join date" },
  { key: "{user_createdate}", desc: "Account creation date" },
  { key: "{server_name}", desc: "Server name" },
  { key: "{server_id}", desc: "Server ID" },
  { key: "{server_membercount}", desc: "Member count" },
  { key: "{server_icon}", desc: "Server icon URL" },
];

const COLOR_PRESETS = [
  "#9933ff", "#5865F2", "#57F287", "#FEE75C",
  "#ED4245", "#EB459E", "#3BA55D", "#FAA61A",
];

// ── Discord-style embed preview ──────────────────────────────────────────────

function EmbedPreview({ slot }: { slot: GreetSlot }) {
  const preview = (text: string) =>
    text
      .replace(/\{user_name\}/g, "Nova")
      .replace(/\{user\}/g, "@Nova")
      .replace(/\{server_name\}/g, "My Server")
      .replace(/\{server_membercount\}/g, "4,231")
      .replace(/\{user_nick\}/g, "Nova")
      .replace(/\{[^}]+\}/g, "[variable]");

  const hexColor = slot.embed.color || "#9933ff";
  const content = preview(slot.message || slot.embed.message || "");

  if (slot.type === "simple") {
    return (
      <div className="rounded-lg overflow-hidden bg-[#2b2d31] shadow-xl max-w-full p-3.5">
        <p className="text-[12px] text-gray-200 whitespace-pre-wrap leading-relaxed">
          {content || "Simple welcome message preview"}
        </p>
        <div className="mt-3 flex items-center gap-1.5">
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
            slot.enabled
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              : "bg-white/5 text-gray-500 border border-white/10"
          }`}>
            {slot.enabled ? "Enabled" : "Disabled"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg overflow-hidden bg-[#2b2d31] shadow-xl max-w-full">
      {content && (
        <div className="px-3.5 pt-3">
          <p className="text-[12px] text-gray-200 whitespace-pre-wrap leading-relaxed">{content}</p>
        </div>
      )}
      {/* Author row */}
      {slot.embed.author_name && (
        <div className="px-3.5 pt-3 flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-white/10 flex-shrink-0" />
          <span className="text-[12px] font-semibold text-gray-200">{preview(slot.embed.author_name)}</span>
        </div>
      )}

      {/* Main content area */}
      <div className="flex gap-2 px-3.5 pt-2 pb-3">
        <div
          className="w-1 flex-shrink-0 rounded-full self-stretch"
          style={{ backgroundColor: hexColor }}
        />
        <div className="flex-1 min-w-0 space-y-1">
          {slot.embed.title && (
            <p className="text-[13px] font-bold text-white leading-snug">{preview(slot.embed.title)}</p>
          )}
          {slot.embed.description && (
            <p className="text-[12px] text-gray-300 whitespace-pre-wrap leading-relaxed">
              {preview(slot.embed.description)}
            </p>
          )}
          {/* Image area */}
          {slot.embed.image && (
            <div className="mt-2 h-20 rounded bg-white/5 flex items-center justify-center border border-white/5">
              <ImageIcon className="h-4 w-4 text-gray-500" />
              <span className="text-[10px] text-gray-500 ml-1">Image</span>
            </div>
          )}
        </div>
        {/* Thumbnail */}
        {slot.embed.thumbnail && (
          <div className="w-16 h-16 rounded bg-white/10 flex-shrink-0 flex items-center justify-center border border-white/5">
            <ImageIcon className="h-4 w-4 text-gray-500" />
          </div>
        )}
      </div>

      {/* Footer */}
      {slot.embed.footer_text && (
        <div className="px-3.5 pb-3 flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 rounded-full bg-white/10 flex-shrink-0" />
          <span className="text-[10px] text-gray-500">{preview(slot.embed.footer_text)}</span>
        </div>
      )}

      {/* Enabled status chip */}
      <div className="px-3.5 pb-2 flex items-center gap-1.5">
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
          slot.enabled
            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
            : "bg-white/5 text-gray-500 border border-white/10"
        }`}>
          {slot.enabled ? "Enabled" : "Disabled"}
        </span>
        {slot.channelId && (
          <span className="text-[10px] text-gray-500 flex items-center gap-1">
            <Hash className="h-2.5 w-2.5" /> channel selected
          </span>
        )}
      </div>
    </div>
  );
}

// ── Template picker ──────────────────────────────────────────────────────────

function TemplateCard({ templateId, selected, onSelect }: {
  templateId: string; selected: boolean; onSelect: () => void;
}) {
  const tpl = GREET_TEMPLATES.find((t) => t.id === templateId) ?? GREET_TEMPLATES[0];
  return (
    <button
      onClick={onSelect}
      className={`relative rounded-xl overflow-hidden border-2 transition-all text-left group ${
        selected
          ? "border-branding-purple shadow-[0_0_16px_rgba(153,51,255,0.4)]"
          : "border-white/10 hover:border-white/30"
      }`}
    >
      <div className={`h-20 bg-gradient-to-br ${tpl.gradient} flex items-center justify-center relative`}>
        <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-white font-bold text-sm">
          U
        </div>
        {selected && (
          <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-branding-purple flex items-center justify-center">
            <span className="text-[10px] text-white">✓</span>
          </div>
        )}
      </div>
      <div className="p-2 bg-[#131020]">
        <p className="text-[11px] font-semibold text-white truncate">{tpl.label}</p>
      </div>
    </button>
  );
}

// ── Single slot editor ───────────────────────────────────────────────────────

function SlotEditor({
  slot, guildId, channels, locked,
}: {
  slot: GreetSlot; guildId: string; channels: ServerChannel[]; locked: boolean;
}) {
  const {
    local, setLocal, isDirty, markSaved, discard,
  } = useEditableConfig(slot);
  const [saving, setSaving] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const update = (patch: Partial<GreetSlot["embed"]>) =>
    setLocal((s) => s ? { ...s, embed: { ...s.embed, ...patch } } : s);

  const insertVar = (key: string) =>
    update({ description: (local?.embed.description ?? "") + " " + key });

  const handleSave = useCallback(async () => {
    if (!local || !guildId || locked) return;
    setSaving(true);
    setSaveError(null);
    try {
      await dashApi.saveGreetSlot(guildId, local.slotIndex, local);
      markSaved();
    } catch (e: any) {
      setSaveError(e?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }, [guildId, local, locked, markSaved]);

  if (locked) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
          <Lock className="h-6 w-6 text-amber-400" />
        </div>
        <p className="text-sm font-semibold text-white">Premium Slot</p>
        <p className="text-xs text-gray-500 max-w-xs">
          Unlock up to 3 welcome message setups with a Premium subscription.
        </p>
        <a href="/premium" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold hover:opacity-90 transition">
          <Crown className="h-3.5 w-3.5" /> Upgrade to Premium
        </a>
      </div>
    );
  }

  if (!local) return null;

  const textChannels = channels.filter((c) => c.type === 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 pb-20">
      {/* Left - editor */}
      <div className="space-y-4">
        {saveError && (
          <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 flex items-center gap-2 text-sm text-red-300">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            {saveError}
          </div>
        )}

        {/* Enable + channel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <div>
              <p className="text-sm font-medium text-white">Enable Welcome Message</p>
              <p className="text-xs text-gray-500">Send greet when a member joins</p>
            </div>
            <Switch
              checked={local.enabled}
              onCheckedChange={(v) => setLocal((s) => s ? { ...s, enabled: v } : s)}
            />
          </div>

          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-1.5">
            <Label className="text-xs text-gray-400">Message Type</Label>
            <Select
              value={local.type}
              onValueChange={(v) => setLocal((s) => s ? { ...s, type: v as GreetSlot["type"] } : s)}
            >
              <SelectTrigger className="bg-branding-dark/60 border-white/10 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-branding-darker border-white/10">
                <SelectItem value="embed">Embed Message</SelectItem>
                <SelectItem value="simple">Simple Message</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-1.5">
            <Label className="text-xs text-gray-400 flex items-center gap-1">
              <Hash className="h-3 w-3" /> Welcome Channel
            </Label>
            {textChannels.length > 0 ? (
              <Select
                value={local.channelId ?? ""}
                onValueChange={(v) => setLocal((s) => s ? { ...s, channelId: v || null } : s)}
              >
                <SelectTrigger className="bg-branding-dark/60 border-white/10 text-sm">
                  <SelectValue placeholder="Select channel..." />
                </SelectTrigger>
                <SelectContent className="bg-branding-darker border-white/10 max-h-52 overflow-y-auto">
                  {textChannels.map((ch) => (
                    <SelectItem key={ch.id} value={ch.id} className="text-sm">
                      # {ch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={local.channelId ?? ""}
                onChange={(e) => setLocal((s) => s ? { ...s, channelId: e.target.value || null } : s)}
                placeholder="Channel ID"
                className="bg-branding-dark/60 border-white/10 font-mono text-sm"
              />
            )}
          </div>
        </div>

        <Card className="p-4 bg-white/[0.02] border-white/5 space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-gray-400">
              {local.type === "simple" ? "Welcome Message" : "Message Content"}
            </Label>
            <Textarea
              value={local.message || ""}
              onChange={(e) => setLocal((s) => s ? {
                ...s,
                message: e.target.value,
                embed: { ...s.embed, message: e.target.value },
              } : s)}
              className="bg-branding-dark/60 border-white/10 min-h-[80px] font-mono text-sm"
              placeholder="Hey {user}, welcome to **{server_name}**!"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-3 items-end">
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-400">Auto Delete</Label>
              <p className="text-[11px] text-gray-500">Optional. Bot command accepts 3 to 300 seconds.</p>
            </div>
            <Input
              type="number"
              min={3}
              max={300}
              value={local.autoDeleteDuration ?? ""}
              onChange={(e) => setLocal((s) => s ? {
                ...s,
                autoDeleteDuration: e.target.value ? Number(e.target.value) : null,
              } : s)}
              placeholder="Off"
              className="bg-branding-dark/60 border-white/10"
            />
          </div>
        </Card>

        {/* Template picker */}
        {local.type === "embed" && <Card className="p-3 bg-white/[0.02] border-white/5">
          <button
            onClick={() => setShowTemplates((v) => !v)}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-branding-purple" />
              <span className="text-sm font-medium text-white">Template</span>
              <span className="text-xs text-gray-400">
                {GREET_TEMPLATES.find((t) => t.id === local.embed.template)?.label ?? "Classic Card"}
              </span>
            </div>
            <Plus className={`h-4 w-4 text-gray-400 transition-transform ${showTemplates ? "rotate-45" : ""}`} />
          </button>
          {showTemplates && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {GREET_TEMPLATES.map((tpl) => (
                <TemplateCard
                  key={tpl.id}
                  templateId={tpl.id}
                  selected={local.embed.template === tpl.id}
                  onSelect={() => { update({ template: tpl.id }); setShowTemplates(false); }}
                />
              ))}
            </div>
          )}
        </Card>}

        {/* Embed fields */}
        {local.type === "embed" && <Card className="p-4 bg-white/[0.02] border-white/5 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-gray-400">Author Name</Label>
            <Input
              value={local.embed.author_name || ""}
              onChange={(e) => update({ author_name: e.target.value || null })}
              placeholder="e.g. Welcome to {server_name}"
              className="bg-branding-dark/60 border-white/10"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-gray-400">Title</Label>
            <Input
              value={local.embed.title}
              onChange={(e) => update({ title: e.target.value })}
              className="bg-branding-dark/60 border-white/10"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-gray-400">Description</Label>
            <Textarea
              value={local.embed.description}
              onChange={(e) => update({ description: e.target.value })}
              className="bg-branding-dark/60 border-white/10 min-h-[90px] font-mono text-sm"
              placeholder="Hey {user}, welcome to **{server_name}**!"
            />
          </div>

          {/* Color + Image + Thumbnail */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-400">Embed Color</Label>
              <div className="flex flex-wrap gap-1 mb-1">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    onClick={() => update({ color: c })}
                    className={`w-5 h-5 rounded-full border-2 transition ${local.embed.color === c ? "border-white scale-110" : "border-transparent hover:scale-105"}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <Input
                type="color"
                value={local.embed.color}
                onChange={(e) => update({ color: e.target.value })}
                className="bg-branding-dark/60 border-white/10 h-8 p-0.5 cursor-pointer"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-400">Image URL</Label>
              <Input
                value={local.embed.image || ""}
                onChange={(e) => update({ image: e.target.value || null })}
                placeholder="https://..."
                className="bg-branding-dark/60 border-white/10 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-400">Thumbnail URL</Label>
              <Input
                value={local.embed.thumbnail || ""}
                onChange={(e) => update({ thumbnail: e.target.value || null })}
                placeholder="https://..."
                className="bg-branding-dark/60 border-white/10 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-gray-400">Footer Text</Label>
            <Input
              value={local.embed.footer_text || ""}
              onChange={(e) => update({ footer_text: e.target.value || null })}
              placeholder="e.g. You are member #{server_membercount}"
              className="bg-branding-dark/60 border-white/10"
            />
          </div>
        </Card>}
      </div>

      {/* Right - live preview + variables */}
      <div className="space-y-3">
        <Card className="p-3 bg-white/[0.02] border-white/5 sticky top-16">
          <div className="flex items-center gap-2 mb-2.5">
            <Eye className="h-3.5 w-3.5 text-branding-purple" />
            <h3 className="text-xs font-semibold text-white">Live Preview</h3>
          </div>
          <EmbedPreview slot={local} />

          <div className="mt-3 pt-3 border-t border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Variable className="h-3.5 w-3.5 text-pink-400" />
              <h3 className="text-xs font-semibold text-white">Variables</h3>
            </div>
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
              {VARIABLES.map((v) => (
                <button
                  key={v.key}
                  onClick={() => insertVar(v.key)}
                  className="w-full text-left px-2 py-1.5 rounded-md hover:bg-white/5 transition group"
                >
                  <code className="text-[11px] text-branding-purple group-hover:text-white block">
                    {v.key}
                  </code>
                  <span className="text-[10px] text-gray-500">{v.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <UnsavedChangesBar isDirty={isDirty} saving={saving} onSave={handleSave} onDiscard={discard} />
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function Greet() {
  const { guildId } = useParams<{ guildId: string }>();
  const { premium } = useIsPremium(guildId);
  const [cfg, setCfg] = useState<GreetConfig | null>(null);
  const [channels, setChannels] = useState<ServerChannel[]>([]);
  const [activeSlot, setActiveSlot] = useState(0);

  useEffect(() => {
    if (!guildId) return;
    dashApi.getGreet(guildId).then(setCfg).catch(() => setCfg(null));
    dashApi.getChannels(guildId).then(setChannels).catch(() => setChannels([]));
  }, [guildId]);

  if (!cfg) {
    return (
      <ServerLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-branding-purple" />
        </div>
      </ServerLayout>
    );
  }

  return (
    <ServerLayout>
      <Helmet>
        <title>Greet Setup | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pink-500 to-branding-purple flex items-center justify-center shadow-[0_0_20px_rgba(153,51,255,0.3)]">
          <MessageSquareHeart className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white">Greet / Welcomer</h1>
          <p className="text-xs text-gray-400">
            Welcome new members with a custom embed.{" "}
            {premium ? (
              <span className="text-amber-400 font-semibold">⭐ Up to 3 slots active.</span>
            ) : (
              <span className="text-gray-500">Free: 1 slot.</span>
            )}
          </p>
        </div>
      </div>

      {/* Slot tabs */}
      <Tabs value={String(activeSlot)} onValueChange={(v) => setActiveSlot(Number(v))} className="w-full">
        <TabsList className="bg-white/5 border border-white/5 mb-4">
          {Array.from({ length: cfg.maxSlots }).map((_, i) => {
            const isLocked = !premium && i > 0;
            return (
              <TabsTrigger
                key={i}
                value={String(i)}
                className="data-[state=active]:bg-branding-purple/20 data-[state=active]:text-white"
              >
                {isLocked ? (
                  <>
                    <Lock className="h-3 w-3 mr-1 text-amber-400" />
                    <span className="text-amber-400">Slot {i + 1}</span>
                  </>
                ) : (
                  <>
                    Slot {i + 1}
                    {cfg.slots[i]?.enabled && (
                      <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                    )}
                  </>
                )}
              </TabsTrigger>
            );
          })}
          {!premium && (
            <TabsTrigger
              value="upgrade"
              onClick={(e) => { e.preventDefault(); window.location.href = "/premium"; }}
              className="text-amber-400/70 text-[10px] cursor-pointer"
            >
              <Crown className="h-3 w-3 mr-1" /> +2 with Premium
            </TabsTrigger>
          )}
        </TabsList>

        {Array.from({ length: cfg.maxSlots }).map((_, i) => {
          const slotData = cfg.slots.find((s) => s.slotIndex === i) ?? cfg.slots[0];
          const isLocked = !premium && i > 0;
          return (
            <TabsContent key={i} value={String(i)}>
              <SlotEditor
                slot={slotData}
                guildId={guildId!}
                channels={channels}
                locked={isLocked}
              />
            </TabsContent>
          );
        })}
      </Tabs>
    </ServerLayout>
  );
}
