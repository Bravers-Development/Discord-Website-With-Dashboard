import { Helmet } from 'react-helmet';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import { ARCHIVE_NEWS } from '@/lib/archiveNews';

const imageUrl = 'https://braversbot.vercel.app/bravers-logo.png';

export default function ArchiveNewsArticle() {
  const { slug } = useParams();
  const article = ARCHIVE_NEWS.find((entry) => entry.slug === slug);

  if (!article) return <Navigate to="/news" replace />;

  const pageUrl = `https://braversbot.vercel.app/news/${article.slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.headline,
    description: article.description,
    url: pageUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    image: imageUrl,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: { '@type': 'Organization', name: 'Bravers Development Team', url: 'https://braversbot.vercel.app/' },
    publisher: {
      '@type': 'Organization',
      name: 'Bravers Bot',
      url: 'https://braversbot.vercel.app/',
      logo: { '@type': 'ImageObject', url: imageUrl },
    },
    articleSection: 'Bravers Updates',
    inLanguage: 'en-US',
  };

  return (
    <div className="min-h-screen bg-branding-darker text-white">
      <Helmet>
        <title>{article.headline} | Bravers</title>
        <meta name="description" content={article.description} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Bravers Bot" />
        <meta property="og:title" content={article.headline} />
        <meta property="og:description" content={article.description} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content="https://braversbot.vercel.app/social-card.png" />
        <meta property="og:image:alt" content="Bravers Discord Bot - security, music, and moderation for your community" />
        <meta property="article:published_time" content={article.publishedAt} />
        <meta property="article:modified_time" content={article.publishedAt} />
        <meta property="article:section" content="Bravers Updates" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={article.headline} />
        <meta name="twitter:description" content={article.description} />
        <meta name="twitter:image" content="https://braversbot.vercel.app/social-card.png" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>
      <Navbar />
      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 futuristic-grid opacity-30" />
        <article className="relative z-10 container mx-auto max-w-4xl px-4 py-16 sm:py-24">
          <Link to="/news" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to news
          </Link>
          <header className="mt-10 border-b border-white/10 pb-10">
            <Badge className="mb-4 border border-branding-red/30 bg-branding-red/10 text-branding-red">
              {article.version ? `BRAVERS UPDATE ${article.version}` : 'BRAVERS UPDATE'}
            </Badge>
            <h1 className="max-w-3xl text-3xl font-bold sm:text-5xl">{article.title}</h1>
            <p className="mt-3 text-sm text-gray-500">
              Published <time dateTime={article.publishedAt}>{article.publishedDate}</time>
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">{article.description}</p>
          </header>

          <div className="mt-10 space-y-10">
            {article.sections.map((section) => (
              <section key={section.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
                <h2 className="text-xl font-semibold">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-sm leading-relaxed text-gray-400">{paragraph}</p>
                ))}
                {section.items && (
                  <ul className="mt-4 space-y-3 text-sm leading-relaxed text-gray-400">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.groups && (
                  <div className="mt-5 space-y-5">
                    {section.groups.map((group, index) => (
                      <div key={group.title ?? index}>
                        {group.title && <h3 className="font-semibold text-white">{group.title}</h3>}
                        {group.paragraphs?.map((paragraph) => (
                          <p key={paragraph} className="mt-2 text-sm leading-relaxed text-gray-400">{paragraph}</p>
                        ))}
                        {group.items && (
                          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-gray-400">
                            {group.items.map((item) => (
                              <li key={item} className="flex gap-2">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-branding-red" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          <p className="mt-10 text-center text-sm text-gray-500">
            Thank you for continuing to support and trust Bravers!
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
