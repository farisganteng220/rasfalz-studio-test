import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { AppShell } from '../components/shell/AppShell';
import { siteConfig, type ProjectItem } from '../config/siteConfig';
import { fetchServerPortfolio } from '../lib/serverContent';
import { useSidebarStore } from '../store/useSidebarStore';
import { useTranslation } from '../i18n';

export const PortfolioApp: React.FC = () => {
  const { t } = useTranslation();
  const portfolio = siteConfig.portfolio;
  const location = useLocation();
  const navigate = useNavigate();
  const { activeContextualItem, setActiveContextual } = useSidebarStore();

  // Portfolio added/edited from the Telegram bot, merged with the static list.
  const [serverProjects, setServerProjects] = useState<ProjectItem[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const items = await fetchServerPortfolio();
      if (active) setServerProjects(items);
    };
    void load();
    const interval = window.setInterval(() => void load(), 30000);
    const onFocus = () => void load();
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const projects = useMemo(() => {
    const seen = new Set(serverProjects.map((project) => project.id));
    return [...serverProjects, ...portfolio.projects.filter((project) => !seen.has(project.id))];
  }, [serverProjects, portfolio.projects]);

  const switchFilter = (sidebarId: string, hash: string) => {
    setActiveContextual('portfolio', sidebarId);
    navigate(`${location.pathname}#${hash}`, { replace: true });
  };

  // Sync active filter from sidebar or URL hash
  const activeFilter = useMemo(() => {
    const raw = activeContextualItem['portfolio'] || '';
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'web' || raw === 'portfolio-web') {
      return 'web';
    }
    if (hash === 'brand' || raw === 'portfolio-brand') {
      return 'brand';
    }
    return 'all';
  }, [activeContextualItem, location.hash]);

  // Filter projects by curated categories
  const filteredProjects = useMemo(() => {
    if (activeFilter === 'web') {
      return projects.filter(
        (p) =>
          p.category.toLowerCase().includes('web') ||
          p.category.toLowerCase().includes('spatial') ||
          p.category.toLowerCase().includes('architecture')
      );
    }
    if (activeFilter === 'brand') {
      return projects.filter(
        (p) =>
          p.category.toLowerCase().includes('brand') ||
          p.category.toLowerCase().includes('creative') ||
          p.category.toLowerCase().includes('motion')
      );
    }
    return projects;
  }, [projects, activeFilter]);

  return (
    <AppShell appId="portfolio">
      <div className="w-full flex-1 min-h-full flex flex-col bg-transparent text-neutral-900 dark:text-[#EDEDED] select-text overflow-y-auto">
        <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 space-y-10 sm:space-y-12 pb-32">
          {/* Header — ringkas, satu baris metadata + judul */}
          <header className="space-y-5 border-b border-black/[0.08] dark:border-white/[0.08] pb-6 sm:pb-8">
            <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B]" />
                {t('portfolio_app.index_label', { year: new Date().getFullYear() })}
              </span>
              <span className="shrink-0">
                {t('portfolio_app.curated_archives', { count: projects.length })}
              </span>
            </div>

            <div className="max-w-2xl space-y-2">
              <h1 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-[#EDEDED]">
                {t('portfolio_app.heading')}
              </h1>
              <p className="font-sans text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                {t('portfolio_app.subheading')}
              </p>
            </div>
          </header>

          {/* Grid seragam: 1 kolom di mobile, 2 kolom di desktop */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10 sm:gap-y-12">
            {filteredProjects.map((project) => (
              <a
                key={project.id}
                href={project.liveUrl || '#'}
                target={project.liveUrl ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="group flex flex-col gap-3 outline-none focus-visible:ring-2 focus-visible:ring-[#E8212B] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-[15px]"
                aria-label={`${project.title} - ${project.category}`}
              >
                <div className="w-full aspect-[16/9] overflow-hidden rounded-[15px] bg-neutral-100 dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.08] transition-colors duration-300 group-hover:border-black/20 dark:group-hover:border-white/20">
                  {project.videoUrl ? (
                    <video
                      src={project.videoUrl}
                      poster={project.coverImage || undefined}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                    />
                  ) : (
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="px-0.5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="min-w-0 truncate font-sans text-sm sm:text-[15px] font-medium text-neutral-900 dark:text-[#EDEDED]">
                      {project.title}
                    </h2>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-neutral-400 dark:text-neutral-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>
                  <p className="mt-1 flex items-baseline gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="min-w-0 truncate">{project.category}</span>
                    <span className="shrink-0 font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
                      {project.year}
                    </span>
                  </p>
                  {project.description ? (
                    <p className="mt-1 text-[11px] leading-snug text-neutral-500 dark:text-neutral-400 line-clamp-2">
                      {project.description}
                    </p>
                  ) : null}
                </div>
              </a>
            ))}
          </section>

          {/* Empty fallback */}
          {filteredProjects.length === 0 && (
            <div className="py-20 text-center space-y-4 font-mono text-xs text-neutral-500">
              <p>{t('portfolio_app.empty_projects')}</p>
              <button
                onClick={() => switchFilter('portfolio-all', 'all')}
                className="text-xs text-neutral-900 dark:text-[#EDEDED] underline underline-offset-4 decoration-1 hover:opacity-60 transition-opacity cursor-pointer"
              >
                {t('portfolio_app.show_all')}
              </button>
            </div>
          )}
        </main>
      </div>
    </AppShell>
  );
};

export default PortfolioApp;
