import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { ArrowRight, ArrowUpRight, CalendarDays, Newspaper, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ANTINUKE_RELEASE, DASHBOARD_RELEASE } from '@/lib/releaseNews';
import { ARCHIVE_NEWS } from '@/lib/archiveNews';

const articles = [
  {
    title: DASHBOARD_RELEASE.title,
    description: 'A new way to manage your server is here. Configure your guild and manage available Antinuke features directly from the Bravers web dashboard.',
    publishedAt: DASHBOARD_RELEASE.publishedAt,
    publishedDate: DASHBOARD_RELEASE.publishedDate,
    category: 'Product update',
    path: `/news/${DASHBOARD_RELEASE.slug}`,
  },
  {
    title: `${ANTINUKE_RELEASE.version}: ${ANTINUKE_RELEASE.title}`,
    description: 'Bravers Antinuke v3.9.9 introduces Limit System Mode, instant punishment controls, safer mode switching, and hardened server protection.',
    publishedAt: ANTINUKE_RELEASE.publishedAt,
    publishedDate: ANTINUKE_RELEASE.publishedDate,
    category: 'Security update',
    path: `/news/${ANTINUKE_RELEASE.slug}`,
  },
  ...ARCHIVE_NEWS.map((article) => ({
    title: article.version ? `${article.version}: ${article.title}` : article.title,
    description: article.description,
    publishedAt: article.publishedAt,
    publishedDate: article.publishedDate,
    category: article.category,
    path: `/news/${article.slug}`,
  })),
].sort((first, second) => Date.parse(second.publishedAt) - Date.parse(first.publishedAt));

function ArticleCard({ article }: { article: (typeof articles)[number] }) {
  return (
    <Link
      to={article.path}
      className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-1 hover:border-branding-purple/40 hover:bg-white/[0.05] sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <Badge className="border border-branding-purple/25 bg-branding-purple/10 text-branding-purple">{article.category}</Badge>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-gray-500 transition group-hover:text-white" />
      </div>
      <h3 className="mt-5 text-xl font-semibold leading-snug text-white group-hover:text-branding-brightRed">{article.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-gray-400">{article.description}</p>
      <time dateTime={article.publishedAt} className="mt-6 flex items-center gap-2 text-xs text-gray-500">
        <CalendarDays className="h-3.5 w-3.5" />
        {article.publishedDate}
      </time>
    </Link>
  );
}

export default function NewsIndex() {
  const [search, setSearch] = useState('');
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const matchingArticles = useMemo(
    () => articles.filter((article) =>
      `${article.title} ${article.description} ${article.category}`.toLocaleLowerCase().includes(normalizedSearch),
    ),
    [normalizedSearch],
  );
  const latestArticle = articles[0];
  const showLatest = matchingArticles.includes(latestArticle);
  const otherArticles = matchingArticles.filter((article) => article !== latestArticle);

  return (
    <div className="min-h-screen bg-branding-darker text-white">
      <Helmet>
        <title>News & Updates | Bravers</title>
        <meta name="description" content="The latest Bravers product news, feature releases, and security updates." />
        <link rel="canonical" href="https://braversbot.vercel.app/news" />
      </Helmet>
      <Navbar />
      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 futuristic-grid opacity-30" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-branding-purple/15 blur-3xl" />
        <div className="container relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-28 sm:pt-36">
          <header className="mx-auto max-w-3xl text-center">
            <Badge className="border border-branding-red/30 bg-branding-red/10 text-branding-red">
              <Newspaper className="mr-1.5 h-3.5 w-3.5" /> BRAVERS UPDATES
            </Badge>
            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-6xl">
              News <span className="text-gradient-red">&amp; updates</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">
              Product releases, new features, and the latest from the Bravers team.
            </p>
            <label className="relative mx-auto mt-8 block max-w-xl">
              <Search aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search updates..."
                aria-label="Search news and updates"
                className="h-12 w-full rounded-xl border border-white/10 bg-branding-dark/80 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-branding-purple/60 focus:ring-2 focus:ring-branding-purple/20"
              />
            </label>
          </header>

          {matchingArticles.length > 0 ? (
            <div className="mt-14">
              {showLatest && (
                <section aria-labelledby="latest-news-heading">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="h-6 w-1 rounded-full bg-gradient-to-b from-branding-red to-branding-purple" />
                    <h2 id="latest-news-heading" className="text-xl font-semibold sm:text-2xl">
                      {normalizedSearch ? 'Latest match' : 'Latest news'}
                    </h2>
                  </div>
                  <Link
                    to={latestArticle.path}
                    className="group grid overflow-hidden rounded-2xl border border-branding-purple/25 bg-gradient-to-br from-branding-purple/10 via-white/[0.03] to-branding-red/5 transition hover:border-branding-purple/50 md:grid-cols-[1fr_auto]"
                  >
                    <div className="p-6 sm:p-9">
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge className="border border-branding-red/30 bg-branding-red/10 text-branding-red">LATEST</Badge>
                        <span className="text-sm text-gray-500">{latestArticle.publishedDate}</span>
                      </div>
                      <h3 className="mt-5 max-w-2xl text-2xl font-bold leading-tight sm:text-4xl">{latestArticle.title}</h3>
                      <p className="mt-4 max-w-2xl leading-relaxed text-gray-400">{latestArticle.description}</p>
                      <span className="mt-7 inline-flex items-center text-sm font-medium text-white">
                        Read the update <ArrowRight className="ml-2 h-4 w-4 transition group-hover:translate-x-1" />
                      </span>
                    </div>
                    <div className="hidden items-center justify-center border-l border-white/5 px-10 md:flex">
                      <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04] shadow-2xl shadow-branding-purple/10">
                        <Newspaper className="h-10 w-10 text-branding-purple" />
                      </div>
                    </div>
                  </Link>
                </section>
              )}

              {otherArticles.length > 0 && (
                <section className={showLatest ? 'mt-14' : ''} aria-labelledby="all-news-heading">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="h-6 w-1 rounded-full bg-gradient-to-b from-branding-red to-branding-purple" />
                    <h2 id="all-news-heading" className="text-xl font-semibold sm:text-2xl">
                      {normalizedSearch ? 'Other matches' : 'More updates'}
                    </h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {otherArticles.map((article) => <ArticleCard key={article.path} article={article} />)}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="mt-14 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center">
              <Search className="mx-auto h-8 w-8 text-gray-500" />
              <h2 className="mt-4 text-lg font-semibold">No updates found</h2>
              <p className="mt-2 text-sm text-gray-400">Try another search term.</p>
              <Button variant="outline" className="mt-5 border-white/15 text-white hover:bg-white/10" onClick={() => setSearch('')}>
                Clear search
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
