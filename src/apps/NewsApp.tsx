import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Search, X, ArrowRight, Layers, Tag } from 'lucide-react';
import { siteConfig, NewsArticle } from '../config/siteConfig';
import { AppShell } from '../components/shell/AppShell';
import { ArticleReader } from '../components/news/ArticleReader';
import { useDeviceStore } from '../store/useDeviceStore';
import { useSidebarStore } from '../store/useSidebarStore';
import { useTranslation } from '../i18n';
import { fetchServerNews } from '../lib/serverNews';

export type NewsSectionId = 'all' | 'lainnya';

export type NewsCategoryFilter = 'ALL' | 'PENGUMUMAN' | 'DESIGN' | 'PROMOSI';

export interface NewsSectionMeta {
  id: NewsSectionId;
  sidebarId: string;
  hash: string;
  navLabel: string;
  badgeLabel: string;
  title: string;
  eyebrow: string;
  description: string;
  accentColor: string;
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
}

export const SECTIONS_META: Record<NewsSectionId, NewsSectionMeta> = {
  all: {
    id: 'all',
    sidebarId: 'news-all',
    hash: 'all',
    navLabel: 'Semua',
    badgeLabel: 'Index',
    title: 'Semua Berita',
    eyebrow: 'ARCHIVE // COMPLETE INDEX',
    description:
      'Arsip lengkap publikasi studio: esai desain, catatan rekayasa sistem, pengumuman resmi, dan rilis aset.',
    accentColor: '#FFFFFF',
    icon: Layers,
  },
  lainnya: {
    id: 'lainnya',
    sidebarId: 'news-lainnya',
    hash: 'lainnya',
    navLabel: 'Lainnya',
    badgeLabel: 'Mixed',
    title: 'Pengumuman, Desain & Promosi',
    eyebrow: 'COLLECTED // ANNOUNCEMENTS, DESIGN, PROMOS',
    description:
      'Satu halaman untuk siaran resmi studio, esai desain & tipografi, serta penawaran dan rilis aset terbatas.',
    accentColor: '#F97316',
    icon: Tag,
  },
};

const SECTIONS_LIST: NewsSectionId[] = ['all', 'lainnya'];

const CATEGORY_FILTERS: NewsCategoryFilter[] = ['ALL', 'PENGUMUMAN', 'DESIGN', 'PROMOSI'];

export const NewsApp: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const getSectionNavLabel = (id: NewsSectionId) => {
    switch (id) {
      case 'all': return t('news_app.sec_all_nav');
      case 'lainnya': return t('news_app.sec_others_nav');
      default: return id;
    }
  };

  const getSectionTitle = (id: NewsSectionId) => {
    switch (id) {
      case 'all': return t('news_app.sec_all_title');
      case 'lainnya': return t('news_app.sec_others_title');
      default: return id;
    }
  };

  const { playHapticClick } = useDeviceStore();
  const { activeContextualItem, setActiveContextual, activeTags, clearTags } = useSidebarStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<NewsCategoryFilter>('ALL');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [serverArticles, setServerArticles] = useState<NewsArticle[]>([]);

  // Keep the app in sync with articles published from Telegram.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const articles = await fetchServerNews();
      if (!cancelled) setServerArticles(articles);
    };
    void load();
    const interval = window.setInterval(load, 30000);
    const handleFocus = () => void load();
    window.addEventListener('focus', handleFocus);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const rawArticles = useMemo<NewsArticle[]>(() => {
    const fallback = siteConfig?.studioArticles?.length
      ? siteConfig.studioArticles
      : siteConfig?.news?.articles || [];
    if (!serverArticles.length) return fallback;
    const serverIds = new Set(serverArticles.map((article) => article.id));
    return [...serverArticles, ...fallback.filter((article) => !serverIds.has(article.id))];
  }, [serverArticles]);

  // Determine active section from URL hash or sidebar store
  const activeSection: NewsSectionId = useMemo(() => {
    const raw = (activeContextualItem['news'] || '').toLowerCase();
    const hash = location.hash.replace('#', '').toLowerCase();

    // 1. URL hash (hash lama tetap kompatibel)
    if (
      ['lainnya', 'others', 'pengumuman', 'desain', 'design', 'promosi', 'promo'].includes(hash)
    ) {
      return 'lainnya';
    }

    // 2. Sidebar contextual selection
    if (['news-lainnya', 'news-pengumuman', 'news-desain', 'news-promosi'].includes(raw)) {
      return 'lainnya';
    }

    return 'all';
  }, [activeContextualItem, location.hash]);

  const currentMeta = SECTIONS_META[activeSection];

  // Sync initial sidebar active item if not yet populated
  useEffect(() => {
    const currentSidebar = activeContextualItem['news'];
    if (!currentSidebar) {
      setActiveContextual('news', currentMeta.sidebarId);
    }
  }, [activeContextualItem, currentMeta.sidebarId, setActiveContextual]);

  // Open article directly if ?article=id is provided in URL
  useEffect(() => {
    const articleId = searchParams.get('article');
    if (articleId && rawArticles.length > 0) {
      const found = rawArticles.find((a) => a.id === articleId);
      if (found) setSelectedArticle(found);
    }
  }, [searchParams, rawArticles]);

  // Switch section handler (updates sidebar store + URL hash)
  const handleSwitchSection = (sectionId: NewsSectionId) => {
    playHapticClick?.();
    const meta = SECTIONS_META[sectionId];
    setCategoryFilter('ALL');
    setActiveContextual('news', meta.sidebarId);
    navigate(`${location.pathname}#${meta.hash}`, { replace: true });
  };

  // Handle shell toolbar back/forward/navigation jumps
  const handleShellNavigate = (target: string) => {
    const clean = target.replace('#', '').toLowerCase();
    if (
      ['news-lainnya', 'lainnya', 'others', 'news-pengumuman', 'pengumuman', 'news-desain', 'desain', 'design', 'news-promosi', 'promosi', 'promo'].includes(clean)
    ) {
      handleSwitchSection('lainnya');
    } else {
      handleSwitchSection('all');
    }
  };

  // Real-time Category Filtering, Sidebar Tag Match & Search
  const filteredArticles = useMemo(() => {
    return rawArticles.filter((article) => {
      // 1. Strict Section Category Matching
      let matchSection = true;
      if (activeSection === 'all') {
        matchSection = true;
      } else if (activeSection === 'lainnya') {
        matchSection = ['PENGUMUMAN', 'STUDIO', 'DESIGN', 'PROMOSI'].includes(article.category);
      }

      if (!matchSection) return false;

      // 1b. Category chip filter
      if (categoryFilter !== 'ALL' && article.category !== categoryFilter) return false;

      // 2. Active Sidebar Multi-Select Tags Filter
      if (activeTags && activeTags.length > 0) {
        const matchesAnyTag = activeTags.some((tagId) => {
          if (tagId === 'tag-featured') return Boolean(article.isFresh) || article.bentoType === 'hero-2x2';
          if (tagId === 'tag-uiux')
            return (
              article.category === 'DESIGN' ||
              article.title.toLowerCase().includes('ui') ||
              article.title.toLowerCase().includes('design')
            );
          if (tagId === 'tag-web')
            return (
              article.category === 'SYSTEM' ||
              article.content.toLowerCase().includes('web') ||
              article.category === 'DESIGN'
            );
          if (tagId === 'tag-branding')
            return article.category === 'STUDIO' || article.category === 'PENGUMUMAN';
          return true;
        });
        if (!matchesAnyTag) return false;
      }

      // 3. Real-time Search Query Filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.content.toLowerCase().includes(q)
      );
    });
  }, [rawArticles, activeSection, activeTags, categoryFilter, searchQuery]);

  // Lead story (top article when not searching)
  const featuredArticle = useMemo(() => {
    if (searchQuery.trim()) return null;
    return filteredArticles.length > 0 ? filteredArticles[0] : null;
  }, [filteredArticles, searchQuery]);

  const gridArticles = useMemo(() => {
    if (searchQuery.trim()) return filteredArticles;
    return filteredArticles.length > 1 ? filteredArticles.slice(1) : [];
  }, [filteredArticles, searchQuery]);

  const handleOpenArticle = (art: NewsArticle) => {
    playHapticClick?.();
    setSelectedArticle(art);
  };

  const handleCloseArticle = () => {
    playHapticClick?.();
    setSelectedArticle(null);
  };

  // Helper for image fallback
  const getFallbackCover = (cat: string) => {
    switch (cat) {
      case 'STUDIO':
      case 'PENGUMUMAN':
        return 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=85';
      case 'DESIGN':
        return 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=85';
      case 'AUDIO':
        return 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=85';
      case 'PROMOSI':
        return 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=85';
      case 'SYSTEM':
      default:
        return 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=85';
    }
  };

  return (
    <AppShell appId="news" onNavigate={handleShellNavigate}>
      <div className="relative flex h-full w-full flex-col overflow-y-auto overflow-x-hidden bg-transparent font-sans text-neutral-900 select-text dark:text-[#EDEDED]">
        {/* Masthead */}
        <header className="sticky top-0 z-20 border-b border-black/[0.08] bg-white/95 backdrop-blur-md select-none dark:border-white/[0.08] dark:bg-[#0A0A0C]/95">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8212B]" aria-hidden="true" />
                <span className="truncate">
                  {t('news_app.journal_prefix')} {getSectionNavLabel(activeSection)}
                </span>
                <span className="text-neutral-300 dark:text-neutral-700" aria-hidden="true">·</span>
                <span className="shrink-0">{t('news_app.articles_count', { count: filteredArticles.length })}</span>
              </div>
              <h1 className="truncate font-sans text-base font-semibold tracking-tight text-neutral-900 sm:text-lg dark:text-white">
                {getSectionTitle(activeSection)}
              </h1>
            </div>

            <div className="relative w-36 shrink-0 sm:w-52">
              <Search
                size={13}
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('news_app.search_placeholder')}
                className="h-8 w-full rounded-[10px] border border-black/[0.08] bg-neutral-100 pr-7 pl-8 font-sans text-xs text-neutral-900 outline-none transition-colors placeholder:text-neutral-500 focus:border-neutral-400 dark:border-white/[0.08] dark:bg-[#141518] dark:text-white dark:focus:border-white/25"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 transition-colors hover:text-neutral-900 dark:hover:text-white"
                  aria-label={t('news_app.clear_search')}
                >
                  <X size={11} strokeWidth={2} />
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 space-y-5 p-4 sm:p-6">
          {/* Category filter chips */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('news_app.filter_category_aria')}>
            {CATEGORY_FILTERS.map((cat) => {
              const label =
                cat === 'ALL'
                  ? t('news_app.sec_all_nav')
                  : cat === 'PENGUMUMAN'
                  ? t('news_app.sec_notice_nav')
                  : cat === 'DESIGN'
                  ? t('news_app.sec_design_nav')
                  : t('news_app.sec_promo_nav');
              const isActive = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playHapticClick?.();
                    setCategoryFilter(cat);
                  }}
                  aria-pressed={isActive}
                  className={`rounded-[10px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'border-transparent bg-neutral-900 text-white dark:bg-white dark:text-black'
                      : 'border-black/[0.08] text-neutral-600 hover:bg-black/[0.03] dark:border-white/[0.08] dark:text-neutral-300 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Active tag filter */}
          {activeTags && activeTags.length > 0 && (
            <div className={`flex flex-wrap items-center gap-2 px-3 py-2 font-mono text-[10px] text-neutral-500 uppercase tracking-wide dark:text-neutral-400`}>
              <span>{t('news_app.filter_tag_active')}</span>
              {activeTags.map((tag) => (
                <span key={tag} className="rounded-[10px] border border-black/[0.08] px-1.5 py-0.5 text-neutral-700 dark:border-white/[0.08] dark:text-neutral-200">
                  #{tag.replace('tag-', '')}
                </span>
              ))}
              <button
                type="button"
                onClick={() => clearTags()}
                className="ml-auto text-[#E8212B] hover:underline"
              >
                {t('news_app.clear_tag')}
              </button>
            </div>
          )}

          {/* Lead story — teks sebagai fokus, gambar hanya pelengkap */}
          {!searchQuery && featuredArticle && (
            <motion.article
              onClick={() => handleOpenArticle(featuredArticle)}
              whileTap={{ scale: shouldReduceMotion ? 1 : 0.995 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="group cursor-pointer select-none rounded-[15px] border border-black/[0.08] p-4 transition-colors hover:border-black/20 sm:p-5 dark:border-white/[0.08] dark:hover:border-white/20"
            >
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    <span className="text-[#E8212B]">{featuredArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredArticle.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredArticle.readTime}</span>
                  </div>

                  <h2 className="line-clamp-2 font-sans text-sm leading-snug font-semibold text-neutral-900 sm:text-base dark:text-white">
                    {featuredArticle.title}
                  </h2>

                  <p className="line-clamp-2 font-sans text-xs leading-relaxed text-neutral-500 sm:text-sm dark:text-neutral-400">
                    {featuredArticle.excerpt}
                  </p>

                  <span className="inline-flex items-center gap-1 pt-0.5 font-sans text-xs font-medium text-neutral-900 dark:text-white">
                    {t('news_app.read_article')}
                    <ArrowRight size={12} strokeWidth={1.75} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>

                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[10px] border border-black/[0.08] bg-neutral-100 sm:h-24 sm:w-24 dark:border-white/[0.08] dark:bg-[#161618]">
                  <img
                    src={featuredArticle.coverImage || getFallbackCover(featuredArticle.category)}
                    alt={featuredArticle.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = getFallbackCover(featuredArticle.category);
                    }}
                    className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                  />
                </div>
              </div>
            </motion.article>
          )}

          {/* Article grid */}
          {gridArticles.length > 0 && (
            <section className="space-y-3">
              {!searchQuery && (
                <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500 dark:border-white/[0.08] dark:text-neutral-400">
                  <span className="truncate">{t('news_app.more_articles')} {getSectionNavLabel(activeSection)}</span>
                  <span className="shrink-0">{t('news_app.dispatch_count', { count: gridArticles.length })}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
                {gridArticles.map((article) => (
                  <motion.article
                    key={article.id}
                    onClick={() => handleOpenArticle(article)}
                    whileTap={{ scale: shouldReduceMotion ? 1 : 0.995 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="group flex cursor-pointer flex-col select-none"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden rounded-[15px] border border-black/[0.08] bg-neutral-100 dark:border-white/[0.08] dark:bg-[#161618]">
                      <img
                        src={article.coverImage || getFallbackCover(article.category)}
                        alt={article.title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = getFallbackCover(article.category);
                        }}
                        className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                      />
                    </div>

                    <div className="mt-2.5 space-y-1 px-0.5">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                        <span className="truncate">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0">{article.date}</span>
                      </div>

                      <h3 className="line-clamp-2 font-sans text-sm leading-snug font-medium text-neutral-900 dark:text-[#EDEDED]">
                        {article.title}
                      </h3>

                      <p className="line-clamp-2 font-sans text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                        {article.excerpt}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>
            </section>
          )}

          {/* Empty state */}
          {filteredArticles.length === 0 && (
            <div className="space-y-4 py-16 text-center select-none">
              <Search size={26} className="mx-auto text-neutral-400 dark:text-neutral-500" />
              <div className="space-y-1">
                <p className="font-sans text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  {t('news_app.no_articles_title')}
                </p>
                <p className="mx-auto max-w-sm font-sans text-xs text-neutral-500 dark:text-neutral-400">
                  {t('news_app.no_articles_desc', {
                    section: getSectionTitle(activeSection),
                    query: searchQuery ? t('news_app.and_query', { query: searchQuery }) : '',
                  })}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="rounded-[10px] border border-black/[0.08] px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-black/[0.03] dark:border-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.04]"
                  >
                    {t('news_app.clear_search')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    handleSwitchSection('all');
                    setSearchQuery('');
                    clearTags();
                  }}
                  className="rounded-[10px] bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                >
                  {t('news_app.see_all_news')}
                </button>
              </div>
            </div>
          )}

          {/* Section index (small, quiet) */}
          {!searchQuery && (
            <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 dark:text-neutral-500">
              {SECTIONS_LIST.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSwitchSection(id)}
                  className={`transition-colors hover:text-neutral-900 dark:hover:text-white ${
                    id === activeSection ? 'text-neutral-900 dark:text-white' : ''
                  }`}
                >
                  {getSectionNavLabel(id)}
                </button>
              ))}
            </nav>
          )}
        </main>

        <footer className="border-t border-black/[0.08] px-6 py-5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 select-none dark:border-white/[0.08] dark:text-neutral-500">
          {t('news_app.footer_text', { year: new Date().getFullYear() })}
        </footer>

        <ArticleReader article={selectedArticle} onClose={handleCloseArticle} />
      </div>
    </AppShell>
  );
};

export default NewsApp;
