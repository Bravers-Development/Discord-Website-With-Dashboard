import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Menu, X, Zap, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/docs', label: 'Docs' },
  { to: '/features', label: 'Features' },
  { to: '/news', label: 'News' },
  { to: '/partnership', label: 'Hosting' },
  { to: '/premium', label: 'Premium' },
  { to: '/report', label: 'Report' },
  { to: '/policy', label: 'Policy' },
];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMenuOpen]);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="px-3 sm:px-5 pt-3 sm:pt-4">
        <nav
          className={cn(
            "pointer-events-auto mx-auto max-w-6xl rounded-2xl border border-white/10 bg-branding-dark/60 backdrop-blur-xl transition-all duration-300",
            scrolled
              ? "shadow-[0_8px_40px_-12px_rgba(168,85,247,0.35)] border-white/15 bg-branding-dark/80"
              : "shadow-[0_4px_30px_-15px_rgba(0,0,0,0.6)]"
          )}
        >
          {/* gradient ring accent */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-branding-red/0 via-branding-purple/10 to-branding-red/0 opacity-60" />

          <div className="relative flex items-center justify-between gap-3 px-3 sm:px-4 py-2">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0 group">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-branding-purple/40 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] shadow-lg shadow-branding-purple/10">
                  <img
                    src="/bravers-logo-circle.png"
                    alt=""
                    className="h-8 w-8 object-contain"
                  />
                </span>
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Bravers<span className="text-branding-red">.</span>
              </span>
            </Link>

            {/* Desktop links - pill nav */}
            <div className="hidden lg:flex items-center gap-1 rounded-full bg-white/[0.03] border border-white/5 px-1.5 py-1">
              {navLinks.map((l) => {
                const active = l.to === '/news' ? pathname.startsWith('/news') : pathname === l.to;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={cn(
                      "relative px-3 py-1.5 text-xs font-medium rounded-full transition-all",
                      active
                        ? "text-white bg-gradient-to-r from-branding-red/30 to-branding-purple/30 shadow-inner"
                        : "text-white/65 hover:text-white hover:bg-white/5"
                    )}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </div>

            {/* CTAs */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              {isAuthenticated ? (
                <Link to="/dashboard">
                  <Button variant="outline" size="sm" className="h-8 rounded-full border-white/15 bg-white/5 text-white hover:bg-white/10 text-xs px-3">
                    <User className="mr-1.5 h-3.5 w-3.5" /> Dashboard
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button size="sm" className="h-8 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs px-3 border border-white/10">
                    <User className="mr-1.5 h-3.5 w-3.5" /> Login
                  </Button>
                </Link>
              )}
              <a
                href="https://discord.com/oauth2/authorize?client_id=1196511938323173479&permissions=8&response_type=code&redirect_uri=https%3A%2F%2Fdiscord.gg%2FGcPyHcG6xE&scope=guilds+bot+applications.commands"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="sm" className="h-8 rounded-full bg-gradient-to-r from-branding-red to-branding-purple hover:opacity-90 text-white text-xs px-3 shadow-lg shadow-branding-purple/20">
                  <Zap className="mr-1.5 h-3.5 w-3.5" /> Invite
                </Button>
              </a>
            </div>

            {/* Mobile burger */}
            <button
              className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {/* Mobile sheet */}
          <div
            className={cn(
              "md:hidden grid transition-all duration-300 ease-out",
              isMenuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            )}
          >
            <div className="overflow-hidden">
              <div className="px-3 pb-3 pt-1 border-t border-white/5 mt-1">
                <div className="grid grid-cols-2 gap-1.5">
                  {navLinks.map((l) => {
                    const active = l.to === '/news' ? pathname.startsWith('/news') : pathname === l.to;
                    return (
                      <Link
                        key={l.to}
                        to={l.to}
                        className={cn(
                          "px-3 py-2 rounded-xl text-sm font-medium text-center transition",
                          active
                            ? "bg-gradient-to-r from-branding-red/30 to-branding-purple/30 text-white"
                            : "bg-white/[0.03] text-white/75 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        {l.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex flex-col gap-2">
                  {isAuthenticated ? (
                    <Link to="/dashboard">
                      <Button variant="outline" className="w-full rounded-xl border-white/15 bg-white/5 text-white hover:bg-white/10">
                        <User className="mr-2 h-4 w-4" /> Dashboard
                      </Button>
                    </Link>
                  ) : (
                    <Link to="/login">
                      <Button className="w-full rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/10">
                        <User className="mr-2 h-4 w-4" /> Login
                      </Button>
                    </Link>
                  )}
                  <a
                    href="https://discord.com/oauth2/authorize?client_id=1196511938323173479&permissions=8&response_type=code&redirect_uri=https%3A%2F%2Fdiscord.gg%2FGcPyHcG6xE&scope=guilds+bot+applications.commands"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="w-full rounded-xl bg-gradient-to-r from-branding-red to-branding-purple hover:opacity-90 text-white shadow-lg shadow-branding-purple/20">
                      <Zap className="mr-2 h-4 w-4" /> Invite Bot
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Navbar;
