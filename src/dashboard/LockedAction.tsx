import { Lock } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { DASHBOARD_LOCKED } from "./config";

/**
 * Wraps any action element. While the dashboard is globally locked, the wrapped
 * children are visually disabled and clicks are blocked. A tooltip explains why.
 */
export function LockedAction({
  children,
  reason = "Dashboard actions are locked while we finish setup.",
  className,
  forceLocked,
}: {
  children: React.ReactNode;
  reason?: string;
  className?: string;
  forceLocked?: boolean;
}) {
  const locked = forceLocked ?? DASHBOARD_LOCKED;
  if (!locked) return <>{children}</>;
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "relative inline-flex pointer-events-auto cursor-not-allowed opacity-60 [&>*]:pointer-events-none [&>*]:select-none",
              className
            )}
            aria-disabled
          >
            {children}
            <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-amber-500/90 text-[10px] font-bold text-black flex items-center justify-center shadow">
              <Lock className="h-2.5 w-2.5" />
            </span>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs text-xs">
          {reason}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
