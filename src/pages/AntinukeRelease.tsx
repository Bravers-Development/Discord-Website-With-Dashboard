import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Shield, Terminal } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ANTINUKE_RELEASE } from '@/lib/releaseNews';

const modes = [
  ['Limit System Mode', 'Threshold-based protection that tracks events per user and acts when configured limits are reached.'],
  ['Strict Mode', 'Immediate action against any unwhitelisted user who performs a protected action.'],
  ['Production Mode', 'Balanced protection for active servers that acts on abnormal behavior while reducing false positives.'],
];

const commands = [
  ['?antinuke instantpunishment', 'View instant punishment status for all protected events.'],
  ['?antinuke instantpunishment edit', 'Toggle instant punishment on or off for individual events.'],
  ['?antinukemode', 'View the active mode, protection status, and event counters.'],
  ['?antinukemode strict', 'Switch directly to Strict Mode.'],
  ['?antinukemode production', 'Switch directly to Production Mode.'],
  ['?antinukemode limit', 'Switch to Limit System Mode.'],
  ['?antinuke', 'View live mode badges, counters, instant punishment status, and the command reference.'],
];

const improvements = [
  'Threat evaluation and counter tracking are hardened for rapid or burst actions.',
  'Recovery snapshots now operate reliably for antinuke-enabled servers with ?antinukerecover.',
  'Rapid consecutive actions are processed reliably without counter inaccuracies.',
  'Confirmation dialogs and interactive menus time out cleanly after inactivity.',
  'Additional security-stack fixes improve reliability at scale.',
];

export default function AntinukeRelease() {
  const pageUrl = 'https://braversbot.vercel.app/news/antinuke-v3-9-9';
  const imageUrl = 'https://braversbot.vercel.app/bravers-logo.png';
  const description = 'Bravers Antinuke v3.9.9 introduces Limit System Mode, instant punishment controls, safer mode switching, and hardened server protection.';
  const articleStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: `${ANTINUKE_RELEASE.version} Antinuke Update: Limit System Mode`,
    description,
    url: pageUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    image: imageUrl,
    datePublished: ANTINUKE_RELEASE.publishedAt,
    dateModified: ANTINUKE_RELEASE.publishedAt,
    author: { '@type': 'Organization', name: 'Bravers Bot', url: 'https://braversbot.vercel.app/' },
    publisher: {
      '@type': 'Organization',
      name: 'Bravers Bot',
      url: 'https://braversbot.vercel.app/',
      logo: { '@type': 'ImageObject', url: imageUrl },
    },
    keywords: 'Discord antinuke, Limit System Mode, Discord security bot, antinuke commands',
    articleSection: 'Discord Bot Updates',
    inLanguage: 'en-US',
  };
  const breadcrumbStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Bravers', item: 'https://braversbot.vercel.app/' },
      { '@type': 'ListItem', position: 2, name: 'Antinuke v3.9.9 Update', item: pageUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-branding-darker text-white">
      <Helmet>
        <title>{ANTINUKE_RELEASE.version} Antinuke Update | Bravers</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Bravers Bot" />
        <meta property="og:title" content={`${ANTINUKE_RELEASE.version} Antinuke Update: Limit System Mode`} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content="https://braversbot.vercel.app/social-card.png" />
        <meta property="og:image:alt" content="Bravers Discord Bot - security, music, and moderation for your community" />
        <meta property="article:published_time" content={ANTINUKE_RELEASE.publishedAt} />
        <meta property="article:modified_time" content={ANTINUKE_RELEASE.publishedAt} />
        <meta property="article:section" content="Discord Bot Updates" />
        <meta property="article:tag" content="Discord antinuke" />
        <meta property="article:tag" content="Limit System Mode" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${ANTINUKE_RELEASE.version} Antinuke Update: Limit System Mode`} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content="https://braversbot.vercel.app/social-card.png" />
        <meta name="twitter:image:alt" content="Bravers Discord Bot - security, music, and moderation for your community" />
        <script type="application/ld+json">{JSON.stringify(articleStructuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbStructuredData)}</script>
      </Helmet>
      <Navbar />
      <main className="relative overflow-hidden">
          <div className="absolute inset-0 futuristic-grid opacity-30 pointer-events-none" />
          <article className="relative z-10 container mx-auto max-w-4xl px-4 py-16 sm:py-24">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Back to Bravers
            </Link>
            <header className="mt-10 border-b border-white/10 pb-10">
              <Badge className="mb-4 border border-branding-red/30 bg-branding-red/10 text-branding-red">ANTINUKE {ANTINUKE_RELEASE.version}</Badge>
              <h1 className="max-w-3xl text-3xl font-bold sm:text-5xl">Limit System Mode is here</h1>
              <p className="mt-3 text-sm text-gray-500">Published {ANTINUKE_RELEASE.publishedDate}</p>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">
                Bravers now gives server owners more control over action thresholds, instant punishments, and protection safety confirmations.
              </p>
            </header>

            <section className="mt-10 rounded-xl border border-branding-red/20 bg-branding-red/5 p-5">
              <h2 className="text-xl font-semibold">What changed</h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-400">
                Version 3.9.9 introduces the requested Limit System Mode, refreshes the Antinuke mode manager and status interface, and strengthens the internal protection engine for active servers.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="flex items-center gap-2 text-xl font-semibold"><Shield className="h-5 w-5 text-branding-red" /> Protection modes</h2>
              <p className="mt-3 text-sm text-gray-400">
                When you run <code className="text-branding-red">?antinuke enable</code>, choose the protection mode that fits your server.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {modes.map(([title, description]) => (
                  <div key={title} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="font-semibold text-white">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-400">{description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-12">
              <h2 className="text-xl font-semibold">Instant punishment controls</h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-400">
                Sensitive events can bypass normal counters and trigger immediate action. Use the commands below to review or edit these event-level controls.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {commands.slice(0, 2).map(([command, description]) => (
                  <div key={command} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <code className="text-sm font-semibold text-branding-red">{command}</code>
                    <p className="mt-2 text-sm text-gray-400">{description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-12">
              <h2 className="flex items-center gap-2 text-xl font-semibold"><Terminal className="h-5 w-5 text-branding-red" /> New and updated commands</h2>
              <div className="mt-5 space-y-3">
                {commands.map(([command, description]) => (
                  <div key={command} className="flex flex-col gap-2 rounded-xl border border-white/10 bg-black/20 p-4 sm:flex-row sm:items-start sm:gap-5">
                    <code className="shrink-0 text-sm font-semibold text-branding-red">{command}</code>
                    <p className="text-sm text-gray-400">{description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-12 rounded-xl border border-branding-purple/20 bg-branding-purple/5 p-5">
              <h2 className="font-semibold">Safety, recovery, and stability</h2>
              <ul className="mt-3 space-y-2 text-sm text-gray-400">
                {improvements.map((item) => (
                  <li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />{item}</li>
                ))}
              </ul>
            </section>

            <p className="mt-10 text-center text-sm text-gray-500">
              Thank you for trusting Bravers to protect your servers. Every update is built to make that protection stronger.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/docs#security"><Button className="bg-branding-red text-white hover:bg-branding-red/90">Read antinuke docs <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
              <Link to="/"><Button variant="outline" className="border-white/20 text-white hover:bg-white/10">Return home</Button></Link>
            </div>
          </article>
      </main>
      <Footer />
    </div>
  );
}