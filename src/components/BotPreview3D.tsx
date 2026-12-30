import { useRef, useEffect } from 'react';
import {
  Home,
  ChevronDown,
  Shield,
  Settings,
  FolderOpen,
  Bell,
  Hourglass,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Check,
} from 'lucide-react';

interface BotPreview3DProps {
  className?: string;
}

const LOGO = '/bravers-logo-circle.png';

const BotPreview3D = ({ className = '' }: BotPreview3DProps) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || reduce) return;

    let raf = 0;
    let pendingX = 0;
    let pendingY = 0;
    let scheduled = false;

    const apply = () => {
      scheduled = false;
      const el = tiltRef.current;
      if (!el) return;
      el.style.transform = `rotateX(${pendingX}deg) rotateY(${pendingY}deg)`;
    };

    const handle = (e: MouseEvent) => {
      if (!visibleRef.current) return;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / window.innerWidth;
      const dy = (e.clientY - cy) / window.innerHeight;
      pendingX = -dy * 14;
      pendingY = dx * 18;
      if (!scheduled) {
        scheduled = true;
        raf = requestAnimationFrame(apply);
      }
    };

    // Pause when hero is scrolled out of view
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    if (wrapRef.current) io.observe(wrapRef.current);

    window.addEventListener('mousemove', handle, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handle);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const SideBtn = ({
    children,
    glow = 'purple',
  }: {
    children: React.ReactNode;
    glow?: 'purple' | 'blue' | 'cyan' | 'red' | 'amber';
  }) => {
    const glowMap: Record<string, string> = {
      purple: 'shadow-[0_0_12px_rgba(153,51,255,0.35)] text-branding-purple',
      blue: 'shadow-[0_0_12px_rgba(51,85,255,0.45)] text-branding-blue',
      cyan: 'shadow-[0_0_12px_rgba(51,204,255,0.45)] text-branding-cyan',
      red: 'shadow-[0_0_12px_rgba(255,0,51,0.45)] text-branding-red',
      amber: 'shadow-[0_0_12px_rgba(255,170,60,0.4)] text-amber-400',
    };
    return (
      <div
        className={`flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#1a1320]/90 border border-white/5 ${glowMap[glow]}`}
      >
        {children}
      </div>
    );
  };

  const Code = ({ children }: { children: React.ReactNode }) => (
    <code className="px-1.5 py-0.5 rounded-[4px] bg-[#0c0810] border border-white/5 text-[10px] sm:text-[11px] font-mono text-white/90">
      {children}
    </code>
  );

  return (
    <div
      ref={wrapRef}
      className={`relative mx-auto w-full max-w-[340px] sm:max-w-md md:max-w-lg ${className}`}
      style={{ perspective: '1400px' }}
    >
      {/* Glow */}
      <div className="absolute -inset-6 bg-gradient-to-br from-branding-red/25 via-branding-purple/20 to-transparent rounded-[2rem] blur-2xl opacity-70 pointer-events-none" />

      <div
        ref={tiltRef}
        className="relative will-change-transform transition-transform duration-200 ease-out"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="relative rounded-2xl border border-branding-purple/25 bg-[#0a0610]/85 backdrop-blur-sm shadow-[0_25px_60px_-15px_rgba(168,85,247,0.45)] p-3 sm:p-4"
          style={{ transform: 'translateZ(40px)' }}
        >
          {/* Header row: avatar + name */}
          <div className="flex items-start gap-2 sm:gap-3">
            <img
              src={LOGO}
              alt="Bravers Bot avatar"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full ring-1 ring-branding-red/40 shrink-0"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-branding-red text-sm sm:text-base">Bravers</span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-[#5865F2] text-white text-[9px] font-bold">
                  <Check className="w-2.5 h-2.5" strokeWidth={3} /> APP
                </span>
                <span className="text-[10px] sm:text-[11px] text-white/40">10:02 PM</span>
              </div>

              {/* Home selector */}
              <div className="mt-2 flex items-center gap-2 px-2 py-1.5 sm:py-2 rounded-lg bg-[#120c1a] border border-white/5">
                <div className="w-6 h-6 rounded-md bg-[#1a1320] border border-white/5 flex items-center justify-center">
                  <Home className="w-3.5 h-3.5 text-white/80" />
                </div>
                <span className="text-xs sm:text-sm text-white/90 flex-1">Home</span>
                <ChevronDown className="w-3.5 h-3.5 text-white/60" />
              </div>
            </div>
          </div>

          {/* Embed */}
          <div className="mt-3 flex gap-2 sm:gap-3">
            <div className="relative flex-1 rounded-r-md rounded-l-sm bg-[#06040a] border border-white/5 pl-3 sm:pl-4 pr-3 py-3 overflow-hidden">
              <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-branding-red rounded-l-sm" />

              <h3 className="text-white font-extrabold text-[13px] sm:text-base leading-tight">
                Bravers Command Suite
              </h3>
              <div className="my-2 h-px bg-white/5" />

              <div className="text-white font-bold text-[11px] sm:text-sm">System Overview</div>
              <ul className="mt-1 space-y-0.5 text-[10px] sm:text-xs text-white/85">
                <li className="flex gap-1.5"><span className="text-white/40">•</span>Commands: 335</li>
                <li className="flex gap-1.5"><span className="text-white/40">•</span>Modules: 99</li>
                <li className="flex gap-1.5 items-center"><span className="text-white/40">•</span>Prefix: <Code>?</Code></li>
              </ul>

              <div className="mt-3 text-white font-bold text-[11px] sm:text-sm">Using Help</div>
              <div className="mt-1 space-y-1 text-[10px] sm:text-xs">
                <Code>?help [category|command]</Code>
                <div className="text-white/85">Example: <Code>?help ping</Code></div>
                <div className="text-white/85">Example: <Code>?help moderation</Code></div>
              </div>

              <div className="mt-3 text-white font-bold text-[11px] sm:text-sm">Links</div>
              <div className="mt-0.5 flex flex-col text-[10px] sm:text-xs text-branding-blue">
                <span className="hover:underline cursor-pointer">Documentation</span>
                <span className="hover:underline cursor-pointer">Invite Bot</span>
                <span className="hover:underline cursor-pointer">Support Server</span>
              </div>

              <div className="my-2 h-px bg-white/5" />
              <div className="text-[9px] sm:text-[11px] italic text-white/55">
                Help page 1/14 | Requested by Unknown
              </div>
            </div>

            {/* Side action column */}
            <div className="flex flex-col justify-between py-1">
              <SideBtn glow="purple"><Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></SideBtn>
              <SideBtn glow="blue"><Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></SideBtn>
              <SideBtn glow="cyan"><FolderOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></SideBtn>
              <SideBtn glow="red"><Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></SideBtn>
              <SideBtn glow="amber"><Hourglass className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></SideBtn>
            </div>
          </div>

          {/* Pagination buttons */}
          <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2 pl-10 sm:pl-14">
            <button className="h-7 sm:h-9 rounded-md bg-[#120c1a] border border-white/5 flex items-center justify-center text-branding-red hover:bg-[#1a1320] transition">
              <ChevronsLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button className="h-7 sm:h-9 rounded-md bg-[#120c1a] border border-white/5 flex items-center justify-center text-emerald-400 hover:bg-[#1a1320] transition">
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button className="h-7 sm:h-9 rounded-md bg-branding-red shadow-[0_0_18px_rgba(255,0,51,0.5)] flex items-center justify-center text-black hover:bg-branding-brightRed transition">
              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button className="h-7 sm:h-9 rounded-md bg-[#120c1a] border border-white/5 flex items-center justify-center text-branding-cyan hover:bg-[#1a1320] transition">
              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button className="h-7 sm:h-9 rounded-md bg-[#120c1a] border border-white/5 flex items-center justify-center text-branding-red hover:bg-[#1a1320] transition">
              <ChevronsRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Floating chip */}
        <div
          className="hidden sm:flex absolute -top-3 -right-3 items-center gap-1.5 px-2.5 py-1 rounded-full bg-branding-darker/90 border border-branding-red/40 backdrop-blur text-[10px] font-semibold text-branding-red shadow-lg"
          style={{ transform: 'translateZ(80px)' }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-branding-red animate-pulse" />
          LIVE PREVIEW
        </div>
      </div>
    </div>
  );
};

export default BotPreview3D;
