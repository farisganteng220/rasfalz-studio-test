import React, { useMemo } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { AppShell } from '../components/shell/AppShell';
import { siteConfig, SocialAccount } from '../config/siteConfig';
import { useTranslation } from '../i18n';

// Monochromatic Vector Platform Icons
const InstagramIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const GithubIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const TwitterXIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const YoutubeIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const LinkedinIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.67 1.67 0 1 0 0-3.34 1.67 1.67 0 0 0 0 3.34M7.86 18.5V9.92H5.07v8.58h2.79z" />
  </svg>
);

const PLATFORM_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Instagram: InstagramIcon,
  Github: GithubIcon,
  Twitter: TwitterXIcon,
  Youtube: YoutubeIcon,
  Linkedin: LinkedinIcon,
};

export const SocialApp: React.FC = () => {
  const { t } = useTranslation();
  const { socialLinks } = siteConfig;
  const accounts: SocialAccount[] = socialLinks.accounts;

  const localizedAccounts = useMemo(() => {
    return accounts.map((acc) => {
      let description = acc.description;
      if (acc.id === 'instagram') description = t('social_app.desc_instagram');
      else if (acc.id === 'github') description = t('social_app.desc_github');
      else if (acc.id === 'twitter') description = t('social_app.desc_twitter');
      else if (acc.id === 'youtube') description = t('social_app.desc_youtube');
      else if (acc.id === 'linkedin') description = t('social_app.desc_linkedin');
      return { ...acc, description };
    });
  }, [accounts, t]);

  return (
    <AppShell appId="social">
      <div className="w-full flex-1 min-h-full flex flex-col bg-transparent text-neutral-900 dark:text-[#EDEDED] select-text overflow-y-auto">
        {/* CONTAINER: narrow, centered reading column */}
        <main className="w-full max-w-2xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8 pb-32">

          {/* HEADER: quiet editorial intro */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B]" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                  {t('social_app.directory_eyebrow')}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                {t('social_app.verified_outposts_count', { count: accounts.length })}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-[#EDEDED]">
                {t('social_app.title')}
              </h1>
              <p className="font-sans text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                {t('social_app.subtitle')}
              </p>
            </div>
          </header>

          {/* CHANNEL LIST: grouped rows in one quiet surface */}
          <section
            aria-label="Official Social Gateways"
            className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.02] overflow-hidden divide-y divide-black/[0.06] dark:divide-white/[0.06]"
          >
            {localizedAccounts.map((acc) => {
              const IconComponent = PLATFORM_ICONS[acc.iconName] || GithubIcon;

              return (
                <a
                  key={acc.id}
                  href={acc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 sm:gap-4 px-4 sm:px-5 py-4 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                  aria-label={`${acc.platform} - ${acc.handle}`}
                >
                  {/* Monochrome platform icon */}
                  <div className="w-9 h-9 rounded-lg bg-black/[0.04] dark:bg-white/[0.05] flex items-center justify-center text-neutral-600 dark:text-neutral-300 shrink-0">
                    <IconComponent size={17} />
                  </div>

                  {/* Platform, handle, one-line description */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <h2 className="font-sans text-sm font-semibold text-neutral-900 dark:text-[#EDEDED] truncate">
                        {acc.handle}
                      </h2>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500 shrink-0">
                        {acc.platform}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {acc.description}
                    </p>
                  </div>

                  {/* Arrow: subtle, reveals on hover */}
                  <ArrowUpRight
                    size={16}
                    className="text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-900 dark:group-hover:text-neutral-200 transition-colors shrink-0"
                  />
                </a>
              );
            })}
          </section>

          {/* FOOTER: single quiet verification line */}
          <footer className="flex items-start gap-2.5 text-neutral-500 dark:text-neutral-400 font-sans text-xs">
            <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {t('social_app.security_notice')}
            </p>
          </footer>
        </main>
      </div>
    </AppShell>
  );
};

export default SocialApp;
