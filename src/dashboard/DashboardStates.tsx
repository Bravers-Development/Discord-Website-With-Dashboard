import { Loader2, ServerCrash, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Shared loading + error states for the dashboard.
 * - DashboardLoading: shown while guild data is being fetched.
 * - DashboardError: friendly "we're working on it" screen when the bot API
 *   is unreachable or returns an error.
 */

export function DashboardLoading({ label = "Loading your dashboard" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-branding-purple to-branding-red blur-2xl opacity-40 animate-pulse" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-branding-purple to-branding-red p-[2px]">
          <div className="w-full h-full rounded-2xl bg-branding-darker flex items-center justify-center">
            <Loader2 className="h-7 w-7 text-white animate-spin" />
          </div>
        </div>
      </div>
      <h2 className="text-lg font-bold text-white">{label}</h2>
      <p className="text-sm text-gray-400 mt-1">Fetching live data from the bot…</p>
      <div className="mt-6 w-full max-w-md space-y-2.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-12 rounded-xl bg-white/[0.03] border border-white/5 animate-pulse"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export function DashboardError({
  kind = "offline",
  onRetry,
}: {
  kind?: "offline" | "error";
  onRetry?: () => void;
}) {
  const offline = kind === "offline";
  const Icon = offline ? WifiOff : ServerCrash;
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-amber-500/30 blur-3xl opacity-50 animate-pulse" />
        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center">
          <Icon className="h-9 w-9 text-amber-400" />
        </div>
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
        We're working on it
      </h2>
      <p className="text-sm text-gray-400 max-w-md leading-relaxed">
        {offline
          ? "The Bravers control panel is being connected to the bot right now. Live server management will be available here very soon - thanks for your patience!"
          : "Something went wrong while loading this page. Our team has been notified. Please try again in a moment."}
      </p>
      <div className="flex items-center gap-2 mt-6">
        {onRetry && (
          <Button
            onClick={onRetry}
            variant="outline"
            className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
          >
            <RefreshCw className="h-4 w-4 mr-2" /> Try again
          </Button>
        )}
        <Button asChild className="bg-branding-purple hover:bg-branding-purple/90">
          <a href="/dashboard/servers">Back to servers</a>
        </Button>
      </div>
      <a
        href="/support"
        className="mt-4 text-xs text-gray-500 hover:text-branding-purple transition"
      >
        Need help? Join our support server →
      </a>
    </div>
  );
}
