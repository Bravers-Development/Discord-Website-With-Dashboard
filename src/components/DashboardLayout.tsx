import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { ArrowUpRight, Bug, Home, LogOut, Server } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const menuItems = [
    { title: 'Overview', icon: Home, path: '/dashboard' },
    { title: 'Server manager', icon: Server, path: '/dashboard/servers' },
    { title: 'Report a bug', icon: Bug, path: '/report' },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-svh w-full bg-[#090711]">
        <Sidebar className="border-r border-white/[0.07] bg-[#0d0b15] text-white">
          <div className="border-b border-white/[0.07] p-4">
            <Link to="/" className="flex items-center gap-3 rounded-xl px-2 py-1">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                <img src="/bravers-logo-circle.png" alt="" className="h-8 w-8 object-contain" />
              </span>
              <span>
                <span className="block text-lg font-bold tracking-tight text-white">Bravers<span className="text-branding-red">.</span></span>
                <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-gray-500">Control center</span>
              </span>
            </Link>
          </div>

          <SidebarContent className="px-3 py-5">
            {user && (
              <div className="mb-7 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3">
                {user.banner && (
                  <div
                    className="mb-3 h-12 rounded-lg bg-cover bg-center opacity-80"
                    style={{ backgroundImage: `linear-gradient(90deg, rgba(13,11,21,.2), rgba(13,11,21,.6)), url(${user.banner})` }}
                  />
                )}
                <div className="flex min-w-0 items-center gap-3">
                  <img src={user.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full border border-white/15 object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{user.globalName || user.username}</p>
                    <p className="truncate text-xs text-gray-500">@{user.username}</p>
                  </div>
                  <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.7)]" />
                </div>
              </div>
            )}

            <SidebarGroup>
              <SidebarGroupLabel className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">Workspace</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === item.path || (item.path === '/dashboard/servers' && pathname.startsWith('/dashboard/server/'))}
                        className="h-10 rounded-xl px-3 text-sm text-gray-400 transition hover:bg-white/[0.05] hover:text-white data-[active=true]:bg-branding-purple/15 data-[active=true]:text-white"
                      >
                        <Link to={item.path}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <div className="mt-auto px-2 pb-3">
              <Link to="/news/bravers-v4-update" className="mb-3 flex items-center gap-2 rounded-xl border border-branding-purple/20 bg-branding-purple/[0.07] p-3 text-xs text-gray-300 transition hover:border-branding-purple/40 hover:bg-branding-purple/10">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-white">Bravers V4 is here</span>
                  <span className="mt-0.5 block text-gray-500">See what’s new</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-branding-purple" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm text-gray-400 transition hover:bg-red-400/10 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </SidebarContent>
        </Sidebar>

        <div className="min-h-svh min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/[0.07] bg-[#090711]/85 px-4 backdrop-blur-xl sm:px-6">
            <SidebarTrigger className="h-9 w-9 rounded-xl border border-white/10 text-gray-300 hover:bg-white/[0.06] hover:text-white" />
            <div className="h-4 w-px bg-white/10" />
            <p className="text-sm font-medium text-gray-300">
              {pathname.startsWith('/dashboard/server/') ? 'Server settings' : pathname === '/dashboard/servers' ? 'Server manager' : 'Overview'}
            </p>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden text-xs text-gray-500 sm:inline">Bravers V4</span>
              {user && (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/servers')}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 transition hover:bg-white/[0.08]"
                  aria-label="Open server manager"
                >
                  <img src={user.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />
                  <span className="max-w-28 truncate text-xs font-medium text-gray-300">{user.globalName || user.username}</span>
                </button>
              )}
            </div>
          </header>
          <main className="relative min-h-[calc(100svh-4rem)] overflow-hidden bg-[radial-gradient(ellipse_at_top_right,rgba(153,51,255,0.07),transparent_36%)]">
            <div className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
