import { NavLink, useParams, Link, Navigate } from "react-router-dom";
import {
  Home, Shield, MessageSquareHeart, Crown, ScrollText,
  ArrowLeft, Sparkles, Zap, Bot, Repeat2, Star, ChevronRight, BookOpen, Ban,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useGuild, useGuildAccess, useIsPremium } from "./hooks";
import { cn } from "@/lib/utils";

const DASHBOARD_ITEMS = [
  { title: "Home", icon: Home, slug: "" },
  { title: "Antinuke", icon: Shield, slug: "antinuke" },
  { title: "Greet / Welcomer", icon: MessageSquareHeart, slug: "greet" },
  { title: "AutoMod", icon: Bot, slug: "automod" },
  { title: "Word Blacklist", icon: Ban, slug: "word-blacklist", adminOnly: true },
  { title: "AutoRole", icon: Repeat2, slug: "autorole" },
  { title: "Custom Roles", icon: Crown, slug: "custom-roles" },
  { title: "Audit Log", icon: ScrollText, slug: "audit" },
];

// ── Premium particle decoration (3 small glowing dots) ───────────────────────
function PremiumParticles() {
  return (
    <div className="absolute top-0 left-0 right-0 h-32 overflow-hidden pointer-events-none">
      <div className="absolute top-6 left-8 w-1.5 h-1.5 rounded-full bg-amber-400/40 shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse" />
      <div className="absolute top-16 right-6 w-1 h-1 rounded-full bg-yellow-300/30 shadow-[0_0_6px_rgba(253,224,71,0.5)] animate-pulse" style={{ animationDelay: "0.7s" }} />
      <div className="absolute top-24 left-14 w-1 h-1 rounded-full bg-amber-300/25 shadow-[0_0_5px_rgba(251,191,36,0.4)] animate-pulse" style={{ animationDelay: "1.4s" }} />
    </div>
  );
}

function GuildSidebar({
  guildId,
  premium,
  isAdmin,
}: {
  guildId: string;
  premium: boolean;
  isAdmin: boolean;
}) {
  const { state } = useSidebar();
  const { sessionExpired, login } = useAuth();
  const collapsed = state === "collapsed";
  const guild = useGuild(guildId);

  return (
    <Sidebar
      collapsible="icon"
      className={cn(
        "border-r",
        premium ? "border-amber-500/10" : "border-white/[0.05]"
      )}
    >
      <SidebarContent
        className={cn(
          "relative overflow-hidden",
          premium
            ? "bg-gradient-to-b from-[#1a0e00] via-[#0f0a00] to-[#0a0800]"
            : "bg-gradient-to-b from-[#0d0b18] via-[#0a0914] to-[#08070f]"
        )}
      >
        {premium && !collapsed && <PremiumParticles />}

        {/* Ambient glow behind content */}
        {premium && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full bg-amber-500/5 blur-3xl" />
          </div>
        )}

        {/* Session expired banner */}
        {sessionExpired && !collapsed && (
          <div className="relative m-2 p-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 z-10">
            <p className="text-[11px] text-amber-300 font-medium mb-1">Session expired</p>
            <button
              onClick={login}
              className="text-[11px] text-white underline hover:text-amber-300 transition"
            >
              Re-login →
            </button>
          </div>
        )}

        {/* Guild header */}
        <div className={cn("relative p-3 z-10", premium ? "border-b border-amber-500/10" : "border-b border-white/[0.04]")}>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-xs text-gray-500 hover:text-white transition group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            {!collapsed && "All Servers"}
          </Link>

          {!collapsed && guild && (
            <div className="mt-3 flex items-center gap-2.5">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center text-sm font-bold shrink-0",
                  premium
                    ? "border border-amber-500/50 shadow-[0_0_16px_rgba(251,191,36,0.25)] ring-1 ring-amber-400/10"
                    : "border border-white/10 bg-[#1a1630]"
                )}
              >
                {guild.icon ? (
                  <img src={guild.icon} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className={premium ? "text-amber-300" : "text-gray-300"}>{guild.name.charAt(0)}</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{guild.name}</p>
                {premium ? (
                  <span className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400/20 to-yellow-300/10 text-amber-300 border border-amber-500/20">
                    <Star className="h-2 w-2" /> PREMIUM
                  </span>
                ) : (
                  <p className="text-[10px] text-gray-600 truncate">ID: {guildId.slice(0, 12)}…</p>
                )}
              </div>
            </div>
          )}

          {collapsed && guild && (
            <div className="mt-3 flex justify-center">
              <div className={cn(
                "w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center text-xs font-bold",
                premium ? "border border-amber-500/40 shadow-[0_0_10px_rgba(251,191,36,0.2)]" : "border border-white/10 bg-[#1a1630]"
              )}>
                {guild.icon ? (
                  <img src={guild.icon} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span>{guild.name.charAt(0)}</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Main nav items */}
        <SidebarGroup className="relative z-10">
          <SidebarGroupLabel
            className={cn(
              "text-[10px] uppercase tracking-widest font-bold",
              premium ? "text-amber-400/50" : "text-gray-600"
            )}
          >
            {!collapsed && "Dashboard"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {DASHBOARD_ITEMS.filter((item) => !item.adminOnly || isAdmin).map((item) => {
                const to = `/dashboard/server/${guildId}${item.slug ? `/${item.slug}` : ""}`;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={to}
                        end={!item.slug}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center gap-2.5 rounded-lg transition-all duration-150 group",
                            isActive
                              ? premium
                                ? "bg-gradient-to-r from-amber-500/20 to-yellow-400/10 text-amber-300 border-l-2 border-amber-400 shadow-[inset_0_0_12px_rgba(251,191,36,0.05)]"
                                : "bg-gradient-to-r from-branding-purple/20 to-indigo-500/10 text-white border-l-2 border-branding-purple"
                              : premium
                                ? "text-amber-100/40 hover:text-amber-200/80 hover:bg-amber-500/5"
                                : "text-gray-500 hover:text-gray-200 hover:bg-white/[0.04]"
                          )
                        }
                      >
                        <item.icon className={cn(
                          "h-4 w-4 shrink-0 transition-transform group-hover:scale-110",
                        )} />
                        {!collapsed && <span className="text-sm font-medium">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="relative z-10">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link
                    to="/docs"
                    className="flex items-center gap-2.5 rounded-lg text-gray-500 transition hover:bg-white/[0.04] hover:text-gray-200"
                  >
                    <BookOpen className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="text-sm font-medium">Documentation</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Bottom plan card */}
        {!collapsed && (
          <div className="mt-auto m-3 relative z-10">
            {premium ? (
              <div className="relative overflow-hidden p-3 rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-900/50 via-yellow-950/30 to-amber-950/40 shadow-[0_0_20px_rgba(251,191,36,0.08)]">
                {/* Shimmer line */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-yellow-300 flex items-center justify-center">
                    <Star className="h-3 w-3 text-black" />
                  </div>
                  <p className="text-xs font-bold text-amber-300">Premium Active</p>
                </div>
                <p className="text-[10px] text-amber-200/50 leading-relaxed">
                  All premium features unlocked for this server.
                </p>
              </div>
            ) : (
              <div className="group relative overflow-hidden p-3 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-branding-purple/20 transition-all duration-200 cursor-pointer">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-branding-purple/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-2 mb-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-branding-purple" />
                  <p className="text-xs font-semibold text-gray-300">Free Plan</p>
                </div>
                <p className="text-[10px] text-gray-600 leading-relaxed mb-2">
                  3 greet slots, 40 whitelist, custom bot identity & more.
                </p>
                <a
                  href="/premium"
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-branding-purple hover:text-white transition"
                >
                  <Zap className="h-3 w-3" /> Upgrade to Premium
                  <ChevronRight className="h-2.5 w-2.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

export default function ServerLayout({ children }: { children: React.ReactNode }) {
  const { guildId } = useParams<{ guildId: string }>();
  const guild = useGuild(guildId);
  const { premium } = useIsPremium(guildId);
  const { access } = useGuildAccess(guildId);
  const { sessionExpired, login } = useAuth();

  if (!guild) return <Navigate to="/dashboard/servers" replace />;

  return (
    <SidebarProvider>
      <div
        className={cn(
          "min-h-screen flex w-full",
          premium
            ? "bg-[#08060e]"
            : "bg-[#0a0914]"
        )}
      >
        <GuildSidebar guildId={guildId!} premium={premium} isAdmin={access?.isAdmin ?? false} />

        <div className="flex-1 flex flex-col min-w-0">
          {sessionExpired && (
            <div className="flex items-center justify-between gap-2 px-4 py-2 bg-amber-500/10 border-b border-amber-500/20">
              <p className="text-xs text-amber-300">
                ⚠️ Your session has expired - dashboard changes require re-login.
              </p>
              <button
                onClick={login}
                className="text-xs text-black bg-amber-400 hover:bg-amber-300 px-3 py-1 rounded-full font-semibold transition"
              >
                Re-login
              </button>
            </div>
          )}

          {/* Top header bar */}
          <header
            className={cn(
              "h-12 flex items-center gap-2 px-3 border-b sticky top-0 z-30 backdrop-blur-xl",
              premium
                ? "border-amber-500/[0.08] bg-[#08060e]/90"
                : "border-white/[0.04] bg-[#0a0914]/90"
            )}
          >
            <SidebarTrigger className={premium ? "text-amber-400/60 hover:text-amber-300" : undefined} />

            {/* Breadcrumb */}
            <div className="flex-1 min-w-0 flex items-center gap-1.5 text-xs">
              <span className="text-gray-600">Dashboard</span>
              <span className="text-gray-700">/</span>
              <span className="text-gray-400 truncate">{guild.name}</span>
            </div>

            {/* Role badge */}
            {access?.isOwner && (
              <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">
                Owner
              </span>
            )}
            {access?.isAdmin && !access?.isOwner && (
              <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                Admin
              </span>
            )}

            {/* Premium badge */}
            {premium ? (
              <span className="text-[10px] font-black uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-black shadow-[0_0_12px_rgba(251,191,36,0.35)] animate-[pulse_3s_ease-in-out_infinite]">
                ⭐ Premium
              </span>
            ) : (
              <a
                href="/premium"
                className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border border-branding-purple/30 text-branding-purple/70 hover:text-branding-purple hover:border-branding-purple/60 transition"
              >
                Free · Upgrade
              </a>
            )}
          </header>

          <main className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-5xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
