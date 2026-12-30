import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Loader2, Shield, Server, Crown, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useManagedGuilds } from "./hooks";

const STEPS = [
  { icon: Shield, label: "Verifying your identity" },
  { icon: Server, label: "Fetching your servers" },
  { icon: Crown, label: "Checking admin permissions" },
];

/**
 * Brief loading screen shown right after login. Cycles through 3 status lines
 * then redirects to the server picker. Pure UX , actual permission filtering
 * happens client-side via useManagedGuilds().
 */
export default function PermissionCheck() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const guilds = useManagedGuilds();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }
    const interval = setInterval(() => {
      setStep((s) => {
        if (s >= STEPS.length) {
          clearInterval(interval);
          navigate("/dashboard/servers", { replace: true });
          return s;
        }
        return s + 1;
      });
    }, 700);
    return () => clearInterval(interval);
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-branding-darker flex items-center justify-center p-4">
      <Helmet>
        <title>Loading | Bravers Dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex relative">
            <div className="absolute inset-0 bg-gradient-to-r from-branding-purple to-branding-red blur-2xl opacity-50 animate-pulse" />
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-branding-purple to-branding-red p-[2px]">
              <div className="w-full h-full rounded-2xl bg-branding-darker flex items-center justify-center">
                <Shield className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
          <h1 className="mt-5 text-xl font-bold text-white">Preparing your dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            We're checking which servers you can manage.
          </p>
        </div>
        <div className="space-y-2">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <div
                key={s.label}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  done
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : active
                      ? "border-branding-purple/40 bg-branding-purple/5"
                      : "border-white/5 bg-white/[0.01]"
                }`}
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : active ? (
                    <Loader2 className="h-4 w-4 text-branding-purple animate-spin" />
                  ) : (
                    <s.icon className="h-4 w-4 text-gray-500" />
                  )}
                </div>
                <span
                  className={`text-sm ${
                    done ? "text-emerald-300" : active ? "text-white" : "text-gray-500"
                  }`}
                >
                  {s.label}
                </span>
                {done && i === 1 && (
                  <span className="ml-auto text-xs text-gray-400">{guilds.length} found</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
