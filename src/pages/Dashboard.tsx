import React from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight,
  Star,
  Server,
  Settings,
  Shield,
  Crown,
  Command,
  Bot,
  BookOpen,
  Globe,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  
  return (
    <DashboardLayout>
      <Helmet>
        <title>Dashboard | Bravers Discord Bot</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="relative mb-6 lg:mb-8 rounded-2xl lg:rounded-3xl overflow-hidden">
        {/* Banner Background */}
        <div 
          className="h-28 sm:h-36 md:h-44 lg:h-52 w-full relative"
          style={{
            background: user?.banner 
              ? `url(${user.banner}) center/cover no-repeat`
              : user?.bannerColor 
                ? user.bannerColor
                : 'linear-gradient(135deg, hsl(var(--branding-purple)) 0%, hsl(var(--branding-red)) 100%)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-branding-darker via-branding-darker/20 to-transparent"></div>
          
          {/* Animated particles overlay */}
          <div className="absolute inset-0 overflow-hidden hidden sm:block">
            <div className="absolute top-10 left-[10%] w-2 h-2 rounded-full bg-white/30 animate-pulse"></div>
            <div className="absolute top-20 left-[30%] w-1.5 h-1.5 rounded-full bg-white/20 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute top-8 right-[20%] w-2 h-2 rounded-full bg-white/25 animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-24 right-[40%] w-1 h-1 rounded-full bg-white/30 animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          </div>
        </div>
        
        {/* Profile Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 lg:p-6">
          <div className="flex items-end gap-3 sm:gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="h-20 w-20 sm:h-24 sm:w-24 lg:h-28 lg:w-28 rounded-full bg-gradient-to-r from-branding-purple via-pink-500 to-branding-red p-[3px] shadow-2xl shadow-branding-purple/30">
                <div className="h-full w-full rounded-full overflow-hidden bg-branding-darker ring-2 sm:ring-4 ring-branding-darker">
                  <img 
                    src={user?.avatar} 
                    alt="Avatar" 
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1 h-6 w-6 sm:h-7 sm:w-7 bg-green-500 rounded-full border-2 sm:border-4 border-branding-darker flex items-center justify-center">
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-white rounded-full animate-pulse"></div>
              </div>
            </div>
            
            {/* User Info */}
            <div className="flex-1 min-w-0 mb-1">
              <div className="flex flex-wrap items-center gap-2 mb-0.5 sm:mb-1">
                <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white truncate">
                  {user?.globalName || user?.username}
                </h1>
                <div className="hidden sm:flex items-center gap-2">
                  <div className="h-6 px-2.5 flex items-center bg-gradient-to-r from-branding-purple to-branding-red rounded-full text-white text-[10px] font-semibold shadow-lg shadow-branding-purple/30">
                    <Sparkles className="h-2.5 w-2.5 mr-1 animate-pulse" />
                    Beta Tester
                  </div>
                </div>
              </div>
              <p className="text-gray-400 text-xs sm:text-sm">@{user?.username}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 sm:mt-2">
                <span className="text-[10px] sm:text-xs px-2 sm:px-3 py-0.5 sm:py-1 bg-white/5 backdrop-blur-sm text-gray-300 rounded-full border border-white/10 truncate max-w-[140px] sm:max-w-none">
                  ID: {user?.id}
                </span>
                <span className="text-[10px] sm:text-xs px-2 sm:px-3 py-0.5 sm:py-1 bg-branding-purple/20 text-branding-purple rounded-full border border-branding-purple/30 flex items-center gap-1">
                  <Server className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  {user?.guilds?.length || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Manage Servers CTA */}
      <Card className="mb-6 bg-gradient-to-r from-branding-purple/15 to-branding-red/15 border-branding-purple/30">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-branding-purple to-branding-red flex items-center justify-center shrink-0">
            <Settings className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-bold text-sm sm:text-base">Configure your servers</h3>
            <p className="text-xs text-gray-400 mt-0.5">Antinuke, greet, custom roles & more , pick a server you manage.</p>
          </div>
          <Button asChild className="bg-white text-black hover:bg-white/90 w-full sm:w-auto">
            <Link to="/dashboard/servers">Open Server Manager <ArrowRight className="h-4 w-4 ml-1" /></Link>
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border-white/10 mb-6 lg:mb-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-branding-purple/5 to-branding-red/5"></div>
        <CardContent className="relative p-4 sm:p-5 lg:p-6">
          <div className="flex items-center justify-between mb-4 lg:mb-5">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-branding-purple to-branding-red p-[1px]">
                <div className="w-full h-full rounded-lg sm:rounded-xl bg-branding-darker flex items-center justify-center">
                  <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-sm sm:text-base lg:text-lg font-bold text-white">Your Discord Universe</h2>
                <p className="text-[10px] sm:text-xs text-gray-400 hidden sm:block">Servers you're connected to</p>
              </div>
            </div>
            <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-branding-purple/20 border border-branding-purple/30">
              <span className="text-xs sm:text-sm font-semibold text-branding-purple">{user?.guilds?.length || 0}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8 gap-2 sm:gap-3">
            {user?.guilds?.slice(0, 16).map((guild) => (
              <div 
                key={guild.id}
                className="group relative aspect-square rounded-xl sm:rounded-2xl bg-gradient-to-br from-white/5 to-transparent border border-white/5 hover:border-branding-purple/40 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-branding-purple/20 cursor-pointer overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-branding-purple/0 to-branding-red/0 group-hover:from-branding-purple/10 group-hover:to-branding-red/10 transition-all duration-300"></div>
                <div className="relative h-full flex flex-col items-center justify-center p-1.5 sm:p-2">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-branding-dark/80 border border-white/10 overflow-hidden mb-1 sm:mb-1.5 group-hover:scale-110 transition-transform duration-300">
                    {guild.icon ? (
                      <img 
                        src={guild.icon} 
                        alt={guild.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm sm:text-base lg:text-lg bg-gradient-to-br from-branding-purple/30 to-branding-red/30">
                        {guild.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <p className="text-[8px] sm:text-[10px] text-white/80 truncate w-full text-center font-medium">{guild.name}</p>
                  {guild.owner && (
                    <div className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1">
                      <Crown className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-yellow-400 drop-shadow-lg" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {(user?.guilds?.length || 0) > 16 && (
            <div className="text-center mt-3 sm:mt-4">
              <span className="text-xs sm:text-sm text-gray-400 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/5 border border-white/10 inline-flex items-center gap-1">
                +{(user?.guilds?.length || 0) - 16} more
                <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card className="relative mb-6 lg:mb-8 overflow-hidden border-white/10 bg-[#100d20]">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-branding-purple/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-branding-red/10 blur-3xl" />
        <CardContent className="relative p-5 sm:p-7 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Dashboard ready
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Your server, <span className="text-branding-purple">your rules.</span>
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
                Set up protection, moderation, and community tools from one place. Pick a server to start configuring Bravers.
              </p>
              <Button asChild className="mt-5 bg-white text-branding-darker hover:bg-gray-100">
                <Link to="/dashboard/servers">
                  Choose a server <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid w-full gap-2 sm:grid-cols-3 lg:max-w-[420px] lg:grid-cols-1">
              {[
                { icon: Shield, title: "Server protection", detail: "Antinuke setup and security controls", href: "/dashboard/servers", accent: "text-emerald-300" },
                { icon: Bot, title: "Message moderation", detail: "Configure AutoMod and filters", href: "/dashboard/servers", accent: "text-branding-purple" },
                { icon: BookOpen, title: "Guides & commands", detail: "Browse Bravers documentation", href: "/docs", accent: "text-amber-300" },
              ].map(({ icon: Icon, title, detail, href, accent }) => (
                <Link
                  key={title}
                  to={href}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 transition hover:border-white/20 hover:bg-white/[0.05]"
                >
                  <Icon className={`h-4 w-4 shrink-0 ${accent}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-white">{title}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-gray-500">{detail}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-gray-500" />
                </Link>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Quick Actions - Modern Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <Card className="group bg-gradient-to-br from-branding-purple/10 to-transparent border-branding-purple/20 hover:border-branding-purple/40 transition-all overflow-hidden">
          <CardContent className="p-4 sm:p-5 lg:p-6 relative">
            <div className="absolute -right-6 -top-6 sm:-right-8 sm:-top-8 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-branding-purple/10 blur-2xl group-hover:bg-branding-purple/20 transition-all"></div>
            <div className="relative flex items-start gap-3 sm:gap-4">
              <div className="w-11 h-11 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-gradient-to-br from-branding-purple to-branding-purple/50 flex items-center justify-center flex-shrink-0 shadow-lg shadow-branding-purple/30">
                <Command className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm sm:text-base lg:text-lg mb-0.5 sm:mb-1">Explore Commands</h3>
                <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">Learn all Bravers commands</p>
                <Button asChild size="sm" className="bg-branding-purple hover:bg-branding-purple/80 text-white text-xs sm:text-sm h-8 sm:h-9">
                  <Link to="/docs" className="flex items-center gap-1.5">
                    View Docs <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="group bg-gradient-to-br from-branding-red/10 to-transparent border-branding-red/20 hover:border-branding-red/40 transition-all overflow-hidden">
          <CardContent className="p-4 sm:p-5 lg:p-6 relative">
            <div className="absolute -right-6 -top-6 sm:-right-8 sm:-top-8 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-branding-red/10 blur-2xl group-hover:bg-branding-red/20 transition-all"></div>
            <div className="relative flex items-start gap-3 sm:gap-4">
              <div className="w-11 h-11 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-gradient-to-br from-branding-red to-branding-red/50 flex items-center justify-center flex-shrink-0 shadow-lg shadow-branding-red/30 overflow-hidden">
                <img src="/bravers-logo-circle.png" alt="Bravers" className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm sm:text-base lg:text-lg mb-0.5 sm:mb-1">Support Bravers</h3>
                <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">Help keep the bot free forever</p>
                <Button asChild size="sm" className="bg-gradient-to-r from-branding-red to-branding-purple text-white hover:opacity-90 text-xs sm:text-sm h-8 sm:h-9">
                  <Link to="/donate" className="flex items-center gap-1.5">
                    Donate <Star className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;