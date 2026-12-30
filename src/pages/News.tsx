import { Helmet } from 'react-helmet';
import { ArrowLeft, ArrowRight, LayoutDashboard, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DASHBOARD_RELEASE } from '@/lib/releaseNews';

const pageUrl = 'https://braversbot.vercel.app/news/bravers-v4-update';
const imageUrl = 'https://braversbot.vercel.app/bravers-logo.png';
const description = 'Bravers V4 is here: manage your Discord server, configure supported guild settings, and access Antinuke features from the new Bravers Web Dashboard.';

const articleStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'NewsArticle',
  headline: 'Bravers V4 Update: The Web Dashboard Is Live',
  description,
  url: pageUrl,
  mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
  image: imageUrl,
  datePublished: DASHBOARD_RELEASE.publishedAt,
  dateModified: DASHBOARD_RELEASE.publishedAt,
  author: { '@type': 'Organization', name: 'Bravers Development Team', url: 'https://braversbot.vercel.app/' },
  publisher: {
    '@type': 'Organization',
    name: 'Bravers Bot',
    url: 'https://braversbot.vercel.app/',
    logo: { '@type': 'ImageObject', url: imageUrl },
  },
  keywords: 'Bravers dashboard, Discord server dashboard, Discord antinuke dashboard, Discord bot update',
  articleSection: 'Bravers Updates',
  inLanguage: 'en-US',
};

const breadcrumbStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Bravers', item: 'https://braversbot.vercel.app/' },
    { '@type': 'ListItem', position: 2, name: 'Bravers V4 Update', item: pageUrl },
  ],
};

const dashboardFeatures = [
  {
    icon: LayoutDashboard,
    title: 'Manage your server from the web',
    description: 'Configure supported guild settings in one convenient place, without relying entirely on bot commands.',
  },
  {
    icon: ShieldCheck,
    title: 'Access Antinuke features',
    description: 'Manage available Antinuke settings through the dashboard and strengthen your server protection.',
  },
  {
    icon: Sparkles,
    title: 'A more convenient Bravers experience',
    description: 'Server owners can use a centralized web interface to manage their Bravers setup.',
  },
];

export default function News() {
  return (
    <div className="min-h-screen bg-branding-darker text-white">
      <Helmet>
        <title>Bravers V4 Update: Web Dashboard Is Live | Bravers</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Bravers Bot" />
        <meta property="og:title" content="Bravers V4 Update: The Web Dashboard Is Live" />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content="https://braversbot.vercel.app/social-card.png" />
        <meta property="og:image:alt" content="Bravers Discord Bot - security, music, and moderation for your community" />
        <meta property="article:published_time" content={DASHBOARD_RELEASE.publishedAt} />
        <meta property="article:modified_time" content={DASHBOARD_RELEASE.publishedAt} />
        <meta property="article:section" content="Bravers V4 Update" />
        <meta property="article:tag" content="Bravers Dashboard" />
        <meta property="article:tag" content="Discord Antinuke" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Bravers V4 Update: The Web Dashboard Is Live" />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content="https://braversbot.vercel.app/social-card.png" />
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
            <Badge className="mb-4 border border-branding-red/30 bg-branding-red/10 text-branding-red">BRAVERS V4 UPDATE</Badge>
            <h1 className="max-w-3xl text-3xl font-bold sm:text-5xl">Bravers V4 is here</h1>
            <p className="mt-3 text-sm text-gray-500">
              Published <time dateTime={DASHBOARD_RELEASE.publishedAt}>{DASHBOARD_RELEASE.publishedDate}</time>
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">
              A new way to manage your server is here. Configure your guild and manage available Antinuke features directly from the Bravers web dashboard.
            </p>
            <a
              href="https://braversbot.vercel.app/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block"
            >
              <Button className="bg-branding-red text-white hover:bg-branding-red/90">
                Open the dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </header>

          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Centralized server management</h2>
            <p className="mt-3 leading-relaxed text-gray-400">
              The Bravers dashboard gives server owners a convenient web-based way to manage supported configurations. Adjust your server settings and access Bravers Antinuke features from one place, alongside the bot commands you already use.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {dashboardFeatures.map(({ icon: Icon, title, description: featureDescription }) => (
                <div key={title} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                  <Icon className="h-5 w-5 text-branding-red" />
                  <h3 className="mt-4 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-400">{featureDescription}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10 rounded-xl border border-branding-purple/20 bg-branding-purple/5 p-5">
            <h2 className="text-xl font-semibold">Security and reliability improvements</h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-400">
              This release also fixes multiple security-related bugs across Bravers, strengthening the protection engine and improving overall system security. Additional internal fixes make supported features more stable and reliable.
            </p>
          </section>

          <p className="mt-10 text-center text-sm text-gray-500">
            Thank you for continuing to trust Bravers. We are expanding features and making server management easier for everyone.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="https://braversbot.vercel.app/dashboard" target="_blank" rel="noopener noreferrer">
              <Button className="bg-branding-red text-white hover:bg-branding-red/90">
                Visit the dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
            <Link to="/">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">Return home</Button>
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
