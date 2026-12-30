import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card } from "@/components/ui/card";
import { ScrollText } from "lucide-react";
import ServerLayout from "../ServerLayout";
import { dashApi } from "../api";
import type { AuditEntry } from "../types";

const ROLE_COLORS: Record<AuditEntry["actorRole"], string> = {
  owner: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
  extra_owner: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  admin: "bg-branding-purple/15 text-branding-purple border-branding-purple/30",
  mod: "bg-blue-500/15 text-blue-300 border-blue-500/30",
};

export default function AuditLog() {
  const { guildId } = useParams<{ guildId: string }>();
  const [entries, setEntries] = useState<AuditEntry[]>([]);

  useEffect(() => {
    if (!guildId) return;
    dashApi.getAuditLog(guildId).then(setEntries).catch(() => setEntries([]));
  }, [guildId]);

  return (
    <ServerLayout>
      <Helmet>
        <title>Audit Log | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="flex items-center gap-3 mb-5">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <ScrollText className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Dashboard Audit Log</h1>
          <p className="text-xs text-gray-400">Every action your team takes here is recorded.</p>
        </div>
      </div>

      <Card className="bg-white/[0.02] border-white/5 divide-y divide-white/5">
        {entries.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-12">No activity yet.</p>
        ) : (
          entries.map((e) => (
            <div key={e.id} className="p-3 sm:p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-branding-dark border border-white/10 overflow-hidden shrink-0">
                {e.actorAvatar ? (
                  <img src={e.actorAvatar} alt="" className="w-full h-full" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold">
                    {e.actorName.charAt(0)}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-white">{e.actorName}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${ROLE_COLORS[e.actorRole]}`}>
                    {e.actorRole.replace("_", " ")}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {e.action}
                  {e.target ? ` , ${e.target}` : ""}
                </p>
              </div>
              <time className="text-[10px] text-gray-500 shrink-0">{new Date(e.timestamp).toLocaleString()}</time>
            </div>
          ))
        )}
      </Card>
    </ServerLayout>
  );
}
