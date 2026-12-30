import { useEffect, useRef, useState } from "react";
import { Crown, Plus, Shield, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TabsContent } from "@/components/ui/tabs";
import { LockedAction } from "../LockedAction";
import { dashApi, getBotApiErrorMessage } from "../api";
import type { AntinukeConfig, ServerMember, WhitelistEntry } from "../types";

interface AntinukeAccessProps {
  guildId: string | undefined;
  config: AntinukeConfig;
  limits: { whitelistTotal: number; whitelistEventScopes: number };
  onRefresh: () => void;
}

type WhitelistEventKey = keyof Omit<WhitelistEntry, "userId">;
type WhitelistColumn = { key: WhitelistEventKey; label: string };

const WHITELIST_COLUMNS: WhitelistColumn[] = [
  { key: "ban", label: "Ban" },
  { key: "kick", label: "Kick" },
  { key: "prune", label: "Prune" },
  { key: "botadd", label: "Bot Add" },
  { key: "serverup", label: "Server Update" },
  { key: "memup", label: "Member Update" },
  { key: "chcr", label: "Channel Create" },
  { key: "chdl", label: "Channel Delete" },
  { key: "chup", label: "Channel Update" },
  { key: "rlcr", label: "Role Create" },
  { key: "rldl", label: "Role Delete" },
  { key: "rlup", label: "Role Update" },
  { key: "integ", label: "Integration" },
  { key: "meneve", label: "Everyone" },
  { key: "mngweb", label: "Webhook" },
  { key: "vanity", label: "Vanity URL" },
];

function emptyEntry(userId: string): WhitelistEntry {
  return Object.fromEntries([
    ["userId", userId],
    ...WHITELIST_COLUMNS.map(({ key }) => [key, false]),
  ]) as WhitelistEntry;
}

function UserIdentity({ userId, member }: { userId: string; member?: ServerMember }) {
  return (
    <div className="flex items-center gap-2 min-w-[150px]">
      {member?.avatar ? (
        <img src={member.avatar} alt="" className="h-8 w-8 rounded-full bg-white/10" />
      ) : (
        <div className="h-8 w-8 rounded-full bg-white/10" />
      )}
      <div className="min-w-0">
        {member ? (
          <>
            <span className="block truncate text-white text-xs" title={member.displayName}>{member.displayName}</span>
            <span className="block truncate text-gray-400 text-[10px]" title={member.username}>@{member.username}</span>
          </>
        ) : (
          <>
            <span className="inline-flex max-w-full items-center rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-gray-300">Discord ID</span>
            <span className="block font-mono text-white text-[10px] break-all">{userId}</span>
          </>
        )}
      </div>
    </div>
  );
}

function selectedEventCount(entry: WhitelistEntry, columns: readonly WhitelistColumn[]): number {
  return columns.filter(({ key }) => entry[key]).length;
}

export default function AntinukeAccess({ guildId, config, limits, onRefresh }: AntinukeAccessProps) {
  const columns = WHITELIST_COLUMNS;
  const [whitelist, setWhitelist] = useState(config.whitelist);
  const [savedWhitelist, setSavedWhitelist] = useState(config.whitelist);
  const [whitelistSaving, setWhitelistSaving] = useState(false);
  const [extraOwners, setExtraOwners] = useState(config.extraOwnerIds);
  const [savedExtraOwners, setSavedExtraOwners] = useState(config.extraOwnerIds);
  const [userProfiles, setUserProfiles] = useState<Record<string, ServerMember>>({});
  const [extraOwnersSaving, setExtraOwnersSaving] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [newEntry, setNewEntry] = useState<WhitelistEntry>(emptyEntry(""));
  const [addOpen, setAddOpen] = useState(false);
  const [newExtraOwnerId, setNewExtraOwnerId] = useState("");

  const whitelistSavingRef = useRef(false);
  const extraSavingRef = useRef(false);
  const savedWhitelistRef = useRef(config.whitelist);
  const savedExtraOwnersRef = useRef(config.extraOwnerIds);
  const whitelistDirty = JSON.stringify(whitelist) !== JSON.stringify(savedWhitelist);
  const extraOwnersDirty = JSON.stringify(extraOwners) !== JSON.stringify(savedExtraOwners);
  const whitelistEventLimit = limits.whitelistEventScopes;
  const profileIds = [...new Set([...whitelist.map((entry) => entry.userId), ...extraOwners])];
  const profileIdsKey = profileIds.join(",");

  useEffect(() => {
    if (!guildId || !profileIdsKey) {
      setUserProfiles({});
      return;
    }

    let active = true;
    setUserProfiles({});
    const userIds = profileIdsKey.split(",");
    void Promise.all(userIds.map(async (userId) => {
      try {
        return [userId, await dashApi.getGuildMember(guildId, userId)] as const;
      } catch (error: unknown) {
        console.warn(`Could not fetch Antinuke profile for Discord user ${userId}`, error);
        return null;
      }
    })).then((profiles) => {
      if (!active) return;
      setUserProfiles(Object.fromEntries(profiles.filter((profile): profile is NonNullable<typeof profile> => profile !== null)));
    });

    return () => { active = false; };
  }, [guildId, profileIdsKey]);

  useEffect(() => {
    if (JSON.stringify(config.whitelist) !== JSON.stringify(savedWhitelistRef.current)) {
      savedWhitelistRef.current = config.whitelist;
      setWhitelist(config.whitelist);
      setSavedWhitelist(config.whitelist);
    }
  }, [config.whitelist]);

  useEffect(() => {
    if (JSON.stringify(config.extraOwnerIds) !== JSON.stringify(savedExtraOwnersRef.current)) {
      savedExtraOwnersRef.current = config.extraOwnerIds;
      setExtraOwners(config.extraOwnerIds);
      setSavedExtraOwners(config.extraOwnerIds);
    }
  }, [config.extraOwnerIds]);

  const changeEntry = (entry: WhitelistEntry, key: WhitelistEventKey, checked: boolean) => {
    const count = selectedEventCount(entry, columns);
    const allSelected = count === columns.length;
    if (
      checked &&
      !entry[key] &&
      Number.isFinite(whitelistEventLimit) &&
      count >= whitelistEventLimit &&
      !allSelected
    ) {
      toast.error(`Your plan allows up to ${whitelistEventLimit} individual whitelist event selections, or all events.`);
      return;
    }
    if (!checked && allSelected && Number.isFinite(whitelistEventLimit)) {
      const retainedKeys = columns.filter((column) => column.key !== key).slice(0, whitelistEventLimit).map((column) => column.key);
      setWhitelist((previous) => previous.map((item) => item.userId === entry.userId
        ? { ...item, ...Object.fromEntries(columns.map((column) => [column.key, retainedKeys.includes(column.key)])) }
        : item));
      return;
    }
    setWhitelist((previous) => previous.map((item) => item.userId === entry.userId
      ? { ...item, [key]: checked }
      : item));
  };

  const saveWhitelist = async () => {
    if (!guildId || whitelistSavingRef.current) return;
    whitelistSavingRef.current = true;
    setWhitelistSaving(true);
    const baselineById = new Map(savedWhitelist.map((entry) => [entry.userId, entry]));
    const currentById = new Map(whitelist.map((entry) => [entry.userId, entry]));
    try {
      for (const entry of whitelist) {
        const baseline = baselineById.get(entry.userId);
        if (!baseline || JSON.stringify(baseline) !== JSON.stringify(entry)) {
          await dashApi.saveWhitelistEntry(guildId, entry);
        }
      }
      for (const baseline of savedWhitelist) {
        if (!currentById.has(baseline.userId)) {
          await dashApi.deleteWhitelistEntry(guildId, baseline.userId);
        }
      }
      savedWhitelistRef.current = whitelist;
      setSavedWhitelist(whitelist);
      onRefresh();
      toast.success("Whitelist changes saved.");
    } catch (error: unknown) {
      onRefresh();
      toast.error(getBotApiErrorMessage(error, "Failed to save whitelist changes."));
    } finally {
      whitelistSavingRef.current = false;
      setWhitelistSaving(false);
    }
  };

  const saveExtraOwners = async () => {
    if (!guildId || extraSavingRef.current) return;
    extraSavingRef.current = true;
    setExtraOwnersSaving(true);
    try {
      for (const id of savedExtraOwners) {
        if (!extraOwners.includes(id)) await dashApi.removeExtraOwner(guildId, id);
      }
      for (const id of extraOwners) {
        if (!savedExtraOwners.includes(id)) await dashApi.addExtraOwner(guildId, id);
      }
      savedExtraOwnersRef.current = extraOwners;
      setSavedExtraOwners(extraOwners);
      onRefresh();
      toast.success("Extra-owner changes saved.");
    } catch (error: unknown) {
      onRefresh();
      toast.error(getBotApiErrorMessage(error, "Failed to save extra-owner changes."));
    } finally {
      extraSavingRef.current = false;
      setExtraOwnersSaving(false);
    }
  };

  const addWhitelistUser = () => {
    const id = newUserId.trim();
    if (!id) return;
    if (whitelist.some((entry) => entry.userId === id)) {
      toast.error("This user is already on the whitelist.");
      return;
    }
    setWhitelist((previous) => [...previous, { ...newEntry, userId: id }]);
    setNewUserId("");
    setNewEntry(emptyEntry(""));
    setAddOpen(false);
  };

  const addExtraOwner = () => {
    const id = newExtraOwnerId.trim();
    if (!id) return;
    if (extraOwners.includes(id)) {
      toast.error("This user is already an extra owner.");
      return;
    }
    setExtraOwners((previous) => [...previous, id]);
    setNewExtraOwnerId("");
  };

  const toggleNewEntry = (key: WhitelistEventKey, checked: boolean) => {
    const count = selectedEventCount(newEntry, columns);
    const allSelected = count === columns.length;
    if (
      checked &&
      !newEntry[key] &&
      Number.isFinite(whitelistEventLimit) &&
      count >= whitelistEventLimit &&
      !allSelected
    ) {
      toast.error(`Your plan allows up to ${whitelistEventLimit} individual whitelist event selections, or all events.`);
      return;
    }
    setNewEntry((previous) => ({ ...previous, [key]: checked }));
  };

  const selectAllNewEntry = () => {
    setNewEntry((previous) => ({
      ...previous,
      ...Object.fromEntries(columns.map(({ key }) => [key, true])),
    }));
  };

  return (
    <>
      <TabsContent value="whitelist" className="mt-4">
        <Card className="p-4 bg-white/[0.02] border-white/5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Per-User Event Whitelist</h3>
              <p className="text-xs text-gray-500 mt-0.5">Whitelisted users bypass antinuke for the checked events only.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                {whitelist.length} / {limits.whitelistTotal === Infinity ? "∞" : limits.whitelistTotal}
              </span>
              <LockedAction
                forceLocked={whitelist.length >= limits.whitelistTotal}
                reason="Whitelist limit reached for your plan."
              >
                <Button size="sm" disabled={whitelistSaving} onClick={() => setAddOpen(true)} className="bg-branding-purple hover:bg-branding-purple/90 text-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" />Add User
                </Button>
              </LockedAction>
            </div>
          </div>

          {whitelistEventLimit !== Infinity && (
            <p className="mb-3 text-[11px] text-gray-500">
              Select up to {whitelistEventLimit} individual events per user, or select all {columns.length}.
            </p>
          )}

          {whitelist.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <Shield className="h-8 w-8 mx-auto mb-2 opacity-20" />
              <p className="text-sm">No whitelisted users yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-white/5">
                  <th className="text-left text-gray-500 font-medium py-2 pr-3 min-w-[160px]">User</th>
                  {columns.map((column) => <th key={column.key} className="text-center text-gray-500 font-medium py-2 px-1 whitespace-nowrap">{column.label}</th>)}
                  <th className="text-center text-gray-500 font-medium py-2 px-2">Remove</th>
                </tr></thead>
                <tbody className="divide-y divide-white/5">
                  {whitelist.map((entry) => {
                    const count = selectedEventCount(entry, columns);
                    const allSelected = count === columns.length;
                    return (
                      <tr key={entry.userId} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-1">
                            <UserIdentity userId={entry.userId} member={userProfiles[entry.userId]} />
                            {whitelistEventLimit !== Infinity && (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={whitelistSaving}
                                className="h-6 px-1 text-[9px]"
                                onClick={() => setWhitelist((previous) => previous.map((item) => item.userId === entry.userId
                                  ? { ...item, ...Object.fromEntries(columns.map((column) => [column.key, count !== columns.length])) }
                                  : item))}
                              >
                                {count === columns.length ? "Clear" : "All"}
                              </Button>
                            )}
                          </div>
                        </td>
                        {columns.map((column) => {
                          const atCap = Number.isFinite(whitelistEventLimit) && count >= whitelistEventLimit && !allSelected;
                          return (
                            <td key={column.key} className="py-2.5 px-1 text-center">
                              <LockedAction forceLocked={atCap && !entry[column.key]} reason={`Your plan allows up to ${whitelistEventLimit} event selections, or all events.`}>
                                <Checkbox checked={!!entry[column.key]} disabled={whitelistSaving || (atCap && !entry[column.key])} onCheckedChange={(checked) => changeEntry(entry, column.key, checked === true)} />
                              </LockedAction>
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-2 text-center">
                          <Button size="icon" variant="ghost" disabled={whitelistSaving} className="h-6 w-6 text-red-400 hover:text-red-300" onClick={() => setWhitelist((previous) => previous.filter((item) => item.userId !== entry.userId))}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <ResourceSaveBar dirty={whitelistDirty} saving={whitelistSaving} onSave={() => void saveWhitelist()} onDiscard={() => setWhitelist(savedWhitelist)} />
        </Card>
      </TabsContent>

      <TabsContent value="extraowners" className="mt-4">
        <Card className="p-4 bg-white/[0.02] border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <Crown className="h-4 w-4 text-yellow-400" />
            <h3 className="text-sm font-semibold text-white">Extra Owners</h3>
            {/* TODO: useIsPremium does not expose an extra-owner maximum; show the count without inventing a plan limit. */}
            <span className="text-xs text-gray-500">({extraOwners.length})</span>
          </div>
          <p className="text-xs text-gray-400 mb-4">
            Extra owners bypass antinuke checks. Only grant this to users you fully trust.
          </p>
          <div className="flex gap-2 mb-4">
            <Input value={newExtraOwnerId} disabled={extraOwnersSaving} onChange={(event) => setNewExtraOwnerId(event.target.value.replace(/\D/g, ""))} placeholder="Discord user ID" maxLength={20} className="bg-branding-dark/60 border-white/10 font-mono" />
            <Button onClick={addExtraOwner} disabled={extraOwnersSaving || !newExtraOwnerId.trim()} className="bg-yellow-500/90 hover:bg-yellow-500 text-black font-semibold">
              {extraOwnersSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
          <div className="space-y-1.5">
            {extraOwners.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">No extra owners set.</p>
            ) : extraOwners.map((id) => (
              <div key={id} className="flex items-center justify-between px-3 py-2 rounded-md bg-yellow-500/5 border border-yellow-500/20">
                <div className="flex items-center gap-2"><Crown className="h-3.5 w-3.5 text-yellow-400" /><UserIdentity userId={id} member={userProfiles[id]} /></div>
                <Button size="icon" variant="ghost" disabled={extraOwnersSaving} className="h-6 w-6 text-red-400 hover:text-red-300" onClick={() => setExtraOwners((previous) => previous.filter((ownerId) => ownerId !== id))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
          <ResourceSaveBar dirty={extraOwnersDirty} saving={extraOwnersSaving} onSave={() => void saveExtraOwners()} onDiscard={() => setExtraOwners(savedExtraOwners)} />
        </Card>
      </TabsContent>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="bg-branding-darker border-white/10 max-w-lg">
          <DialogHeader><DialogTitle className="text-white">Add Whitelisted User</DialogTitle></DialogHeader>
          <div className="py-3 space-y-4">
            <Input value={newUserId} onChange={(event) => setNewUserId(event.target.value.replace(/\D/g, ""))} placeholder="Discord user ID" maxLength={20} className="bg-branding-dark/60 border-white/10 font-mono" />
            <p className="text-xs text-gray-400">Choose protected events for this user:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {columns.map((column) => {
                const count = selectedEventCount(newEntry, columns);
                const allSelected = count === columns.length;
                const atCap = Number.isFinite(whitelistEventLimit) && count >= whitelistEventLimit && !allSelected;
                return (
                  <LockedAction key={column.key} forceLocked={atCap && !newEntry[column.key]} reason={`Your plan allows up to ${whitelistEventLimit} event selections, or all events.`}>
                    <label className="flex items-center gap-2 text-xs text-gray-300">
                      <Checkbox checked={!!newEntry[column.key]} disabled={atCap && !newEntry[column.key]} onCheckedChange={(checked) => toggleNewEntry(column.key, checked === true)} />
                      {column.label}
                    </label>
                  </LockedAction>
                );
              })}
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" className="flex-1 text-xs" onClick={selectAllNewEntry}>Select All</Button>
              <Button size="sm" variant="ghost" className="flex-1 text-xs" onClick={() => setNewEntry(emptyEntry(newUserId))}>Clear All</Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddOpen(false)} className="text-gray-400">Cancel</Button>
            <Button onClick={addWhitelistUser} disabled={!newUserId.trim()} className="bg-branding-purple hover:bg-branding-purple/90">Add to Whitelist</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ResourceSaveBar({
  dirty, saving, onSave, onDiscard,
}: {
  dirty: boolean; saving: boolean; onSave: () => void; onDiscard: () => void;
}) {
  return (
    <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
      <span className={`text-xs ${dirty ? "text-amber-400" : "text-emerald-400"}`}>{dirty ? "Unsaved changes" : "All saved"}</span>
      <div className="flex gap-2">
        {dirty && <Button variant="ghost" size="sm" disabled={saving} onClick={onDiscard}>Discard</Button>}
        <Button size="sm" disabled={!dirty || saving} onClick={onSave} className="bg-branding-purple hover:bg-branding-purple/90">
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}Save Changes
        </Button>
      </div>
    </div>
  );
}
