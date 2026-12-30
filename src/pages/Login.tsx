import { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090711] text-white">
      <Helmet>
        <title>Login | Bravers Discord Bot</title>
        <meta name="description" content="Login to Bravers Bot dashboard with your Discord account." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://braversbot.vercel.app/login" />
      </Helmet>

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(153,51,255,0.17),transparent_40%),radial-gradient(ellipse_at_85%_85%,rgba(255,0,51,0.12),transparent_36%)]" />
        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:52px_52px]" />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
        <section className="mx-auto w-full max-w-xl">
          <Link to="/" className="inline-flex items-center gap-3" aria-label="Bravers home">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] shadow-lg shadow-branding-purple/10">
              <img src="/bravers-logo-circle.png" alt="" className="h-8 w-8 object-contain" />
            </span>
            <span className="text-xl font-bold tracking-tight">Bravers<span className="text-branding-red">.</span></span>
          </Link>

          <div className="mt-12 sm:mt-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-branding-purple/30 bg-branding-purple/10 px-3 py-1.5 text-xs font-medium text-purple-200">
              <Sparkles className="h-3.5 w-3.5 text-branding-purple" />
              YOUR SERVER, UNDER CONTROL
            </div>
            <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              A smarter way to
              <span className="mt-1 block bg-gradient-to-r from-branding-red via-pink-400 to-branding-purple bg-clip-text text-transparent">manage Bravers.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-gray-400 sm:text-lg">
              One secure dashboard for your Discord servers, Antinuke protection, and Bravers settings.
            </p>

            <div className="mt-9 space-y-3">
              {[
                'Configure your servers from one place',
                'Manage protection and moderation settings',
                'Keep control with Discord-based sign-in',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-gray-300">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-green-400/20 bg-green-400/10">
                    <Check className="h-3.5 w-3.5 text-green-300" />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 hidden max-w-md rounded-2xl border border-white/10 bg-white/[0.035] p-4 shadow-2xl shadow-black/30 sm:block">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_12px_rgba(74,222,128,.8)]" />
                <span className="text-xs font-medium text-gray-300">Protection status</span>
              </div>
              <span className="rounded-full border border-green-400/20 bg-green-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-green-300">Active</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                ['SERVERS', 'Your guilds'],
                ['SECURITY', 'Antinuke'],
                ['SETTINGS', 'In one place'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-white/[0.07] bg-black/20 px-3 py-3">
                  <p className="text-[9px] font-semibold tracking-[0.16em] text-gray-500">{label}</p>
                  <p className="mt-1 text-xs font-medium text-gray-200">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="rounded-[1.75rem] border border-white/10 bg-[#100e19]/90 p-6 shadow-[0_32px_100px_-35px_rgba(153,51,255,.36)] backdrop-blur-xl sm:p-9">
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-branding-purple/25 bg-gradient-to-br from-branding-purple/20 to-branding-red/10">
                <ShieldCheck className="h-6 w-6 text-purple-200" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-branding-purple">Bravers dashboard</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">Welcome back</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">Continue securely with your Discord account.</p>
            </div>

            <Button
              onClick={login}
              className="group h-14 w-full rounded-xl bg-[#5865F2] text-base font-semibold text-white shadow-lg shadow-[#5865F2]/15 transition-all hover:-translate-y-0.5 hover:bg-[#4752C4] hover:shadow-[#5865F2]/25"
            >
              <svg className="mr-3 h-5 w-5 shrink-0" viewBox="0 0 71 55" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.440769 45.4204 0.525289C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.525289C25.5141 0.443589 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.6791 44.9291 17.0512 44.6392 17.4067 44.3461C17.4714 44.2924 17.5608 44.2814 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3934 44.2788 53.4832 44.2899 53.5502 44.3433C53.9057 44.6363 54.2779 44.9291 54.6529 45.2082C54.7817 45.304 54.7732 45.504 54.6333 45.5858C52.8646 46.6197 51.0259 47.4931 49.0921 48.2228C48.9662 48.2707 48.9102 48.4172 48.9718 48.5383C50.038 50.6034 51.2554 52.5699 52.5959 54.435C52.6519 54.5139 52.7526 54.5477 52.845 54.5195C58.6464 52.7249 64.529 50.0174 70.6019 45.5576C70.6551 45.5182 70.6887 45.459 70.6943 45.3942C72.1747 30.0791 68.2147 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978ZM23.7259 37.3253C20.2276 37.3253 17.3451 34.1136 17.3451 30.1693C17.3451 26.225 20.1717 23.0133 23.7259 23.0133C27.308 23.0133 30.1626 26.2532 30.1066 30.1693C30.1066 34.1136 27.28 37.3253 23.7259 37.3253ZM47.3178 37.3253C43.8196 37.3253 40.9371 34.1136 40.9371 30.1693C40.9371 26.225 43.7636 23.0133 47.3178 23.0133C50.9 23.0133 53.7545 26.2532 53.6986 30.1693C53.6986 34.1136 50.9 37.3253 47.3178 37.3253Z" fill="currentColor" />
              </svg>
              Continue with Discord
              <ArrowRight className="ml-auto h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
              <LockKeyhole className="h-3.5 w-3.5" />
              Secure sign-in with Discord OAuth
            </div>

            <div className="my-7 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <p className="text-center text-xs leading-relaxed text-gray-500">
              By continuing, you agree to our{' '}
              <Link to="/policy" className="text-gray-300 underline decoration-white/20 underline-offset-4 hover:text-white">Terms of Service</Link>
              {' '}and{' '}
              <Link to="/policy" className="text-gray-300 underline decoration-white/20 underline-offset-4 hover:text-white">Privacy Policy</Link>.
            </p>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-600">
              Login activity (your Discord username, user ID, avatar, and login time) is sent to Bravers' private login log.
            </p>
          </div>

          <Link to="/" className="mt-6 inline-flex w-full items-center justify-center gap-2 text-xs text-gray-500 transition hover:text-white">
            <span>Back to Bravers home</span>
            <ArrowRight className="h-3 w-3 rotate-180" />
          </Link>
        </section>
      </div>
    </main>
  );
};

export default Login;
