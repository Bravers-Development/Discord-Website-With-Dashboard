import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Crown, Shield, ChevronRight, Server as ServerIcon } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { useManagedGuilds } from "./hooks";

export default function ServerSelector() {
  const guilds = useManagedGuilds();

  return (
    <DashboardLayout>
      <Helmet>
        <title>Your Servers | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          Choose a <span className="text-transparent bg-clip-text bg-gradient-to-r from-branding-purple to-branding-red">server</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          We're showing the {guilds.length} server{guilds.length === 1 ? "" : "s"} where you have admin access.
        </p>
      </div>

      {guilds.length === 0 ? (
        <Card className="p-8 text-center bg-white/[0.02] border-white/10">
          <Shield className="h-10 w-10 mx-auto text-gray-500 mb-3" />
          <h2 className="text-lg font-semibold text-white">No manageable servers</h2>
          <p className="text-sm text-gray-400 mt-1 max-w-md mx-auto">
            You need <strong>Manage Server</strong> or <strong>Administrator</strong> permissions, or be the server owner, to configure Bravers here.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {guilds.map((g) => (
            <Link
              key={g.id}
              to={`/dashboard/server/${g.id}`}
              className="group relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br from-white/5 to-transparent hover:border-branding-purple/40 transition-all hover:scale-[1.01]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-branding-purple/0 to-branding-red/0 group-hover:from-branding-purple/10 group-hover:to-branding-red/10 transition" />
              <div className="relative p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-branding-dark border border-white/10 overflow-hidden flex items-center justify-center text-lg font-bold text-white shrink-0">
                  {g.icon ? <img src={g.icon} alt="" className="w-full h-full object-cover" /> : g.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-white truncate">{g.name}</p>
                    {g.owner && <Crown className="h-3.5 w-3.5 text-yellow-400 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1">
                    <ServerIcon className="h-3 w-3" />
                    {g.owner ? "Owner" : "Admin"}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-branding-purple transition" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
