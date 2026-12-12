import React from 'react';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';
import { AppShell } from '../components/shell/AppShell';
import { siteConfig, CommunityLink } from '../config/siteConfig';
import { useSidebarStore } from '../store/useSidebarStore';
import { useTranslation } from '../i18n';

// Minimalist Vector Platform Icons (Exact SVG vectors for WhatsApp & Telegram)
const WhatsAppIcon: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 20 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.59 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.44 19.65L5.27 16.61L5.08 16.3C4.24 14.97 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM9.11 7.44C8.94 7.44 8.68 7.5 8.46 7.74C8.23 7.99 7.6 8.58 7.6 9.77C7.6 10.96 8.48 12.11 8.6 12.27C8.72 12.43 10.3 14.86 12.72 15.91C13.3 16.16 13.75 16.31 14.1 16.42C14.68 16.61 15.22 16.58 15.64 16.52C16.11 16.45 17.08 15.93 17.29 15.35C17.49 14.77 17.49 14.27 17.43 14.17C17.37 14.07 17.21 14.01 16.96 13.88C16.71 13.76 15.48 13.15 15.25 13.07C15.02 12.98 14.86 12.94 14.7 13.18C14.53 13.43 14.06 14.01 13.92 14.17C13.78 14.33 13.64 14.35 13.39 14.23C13.14 14.1 12.34 13.84 11.39 13C10.66 12.35 10.16 11.54 10.02 11.3C9.88 11.05 10 10.92 10.13 10.79C10.24 10.68 10.38 10.49 10.51 10.35C10.64 10.2 10.68 10.09 10.76 9.93C10.84 9.76 10.8 9.62 10.74 9.5C10.68 9.38 10.21 8.23 10.02 7.76C9.83 7.31 9.64 7.37 9.49 7.36C9.35 7.35 9.21 7.44 9.11 7.44Z" />
  </svg>
);

const TelegramIcon: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 20 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.64 8.8L15.08 16.15C14.96 16.68 14.65 16.81 14.2 16.56L11.83 14.81L10.69 15.91C10.56 16.04 10.45 16.15 10.2 16.15L10.37 13.75L14.74 9.8C14.93 9.63 14.7 9.53 14.44 9.7L9.04 13.1L6.71 12.37C6.2 12.21 6.19 11.86 6.82 11.61L15.93 8.1C16.35 7.95 16.72 8.2 16.64 8.8Z" />
  </svg>
);

export const CommunityApp: React.FC = () => {
  const { t } = useTranslation();
  const { community, site } = siteConfig;
  const { activeContextualItem } = useSidebarStore();
  const studioName = site?.name || 'Rasfalz Studio';

  // Resilient data normalization
  const normalizedList: CommunityLink[] = React.useMemo(() => {
    if (Array.isArray(community)) {
      return community;
    }
    if (community && typeof community === 'object') {
      return Object.values(community).map((c: any) => ({
        id: c.id || 'community-link',
        platform: (c.platform || 'whatsapp') as 'whatsapp' | 'telegram',
        type: (c.type || (c.category === 'channels' ? 'channel' : 'group')) as 'group' | 'channel',
        badge: c.badge || 'COMMUNITY',
        title: c.title || 'Community Gateway',
        description: c.description || '',
        url: c.url || '#',
        actionText: c.actionText || c.cta || 'Buka →',
      }));
    }
    return [];
  }, [community]);

  // Contextual filtering when triggered by Finder sidebar
  const currentNav = activeContextualItem['community'] || '';
  const displayList = React.useMemo(() => {
    if (currentNav === 'community-channels' || currentNav === 'channels') {
      return normalizedList.filter((item) => item.type === 'channel');
    }
    if (currentNav === 'community-groups' || currentNav === 'groups') {
      return normalizedList.filter((item) => item.type === 'group');
    }
    return normalizedList;
  }, [normalizedList, currentNav]);

  const pageTitle =
    currentNav === 'community-groups' || currentNav === 'groups'
      ? t('community_app.tab_groups')
      : currentNav === 'community-channels' || currentNav === 'channels'
      ? t('community_app.tab_channels')
      : t('community_app.title');

  const localizedList = React.useMemo(() => {
    return displayList.map((item) => {
      let title = item.title;
      let description = item.description;
      let actionText = item.actionText;
      let badge = item.badge;

      if (item.id === 'wa-group') {
        title = t('community_app.item_wa_group_title');
        description = t('community_app.item_wa_group_desc');
        actionText = t('community_app.item_wa_group_cta');
        badge = t('community_app.group_discussion');
      } else if (item.id === 'wa-channel') {
        title = t('community_app.item_wa_channel_title');
        description = t('community_app.item_wa_channel_desc');
        actionText = t('community_app.item_wa_channel_cta');
        badge = t('community_app.channel_official');
      } else if (item.id === 'tg-group') {
        title = t('community_app.item_tg_group_title');
        description = t('community_app.item_tg_group_desc');
        actionText = t('community_app.item_tg_group_cta');
        badge = t('community_app.group_discussion');
      } else if (item.id === 'tg-channel') {
        title = t('community_app.item_tg_channel_title');
        description = t('community_app.item_tg_channel_desc');
        actionText = t('community_app.item_tg_channel_cta');
        badge = t('community_app.channel_official');
      }
      return { ...item, title, description, actionText, badge };
    });
  }, [displayList, t]);

  return (
    <AppShell appId="community">
      <div className="w-full min-h-full flex-1 flex flex-col bg-transparent text-neutral-900 dark:text-[#EDEDED] select-text overflow-y-auto">
        <main className="w-full max-w-2xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8 pb-32">

          {/* HEADER */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B]" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                  {t('community_app.portal_title')}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center gap-1.5">
                <ShieldCheck size={12} className="text-emerald-600 dark:text-emerald-400" />
                {t('community_app.verified_gateways_count', { count: normalizedList.length })}
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-[#EDEDED]">
                {pageTitle}
              </h1>
              <p className="font-sans text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                {t('community_app.portal_desc', { name: studioName })}
              </p>
            </div>
          </header>

          {/* GATEWAY LIST */}
          <section className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.02] overflow-hidden divide-y divide-black/[0.06] dark:divide-white/[0.06]">
            {localizedList.map((item) => {
              const isWhatsApp = item.platform === 'whatsapp';

              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3.5 sm:gap-4 px-4 sm:px-5 py-4 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                  aria-label={`${item.title} - ${item.actionText}`}
                >
                  <div className="w-9 h-9 rounded-lg bg-black/[0.04] dark:bg-white/[0.05] flex items-center justify-center text-neutral-600 dark:text-neutral-300 shrink-0">
                    {isWhatsApp ? <WhatsAppIcon size={17} /> : <TelegramIcon size={17} />}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {item.title}
                      </h2>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                        {item.badge}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={16}
                    className="mt-0.5 text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-900 dark:group-hover:text-neutral-200 transition-colors shrink-0"
                  />
                </a>
              );
            })}
          </section>

          {/* FOOTER */}
          <footer className="space-y-1.5 text-neutral-500 dark:text-neutral-400 font-mono text-[11px] leading-relaxed">
            <p>{t('community_app.protocols_copyright', { name: studioName })}</p>
            <p className="text-neutral-400 dark:text-neutral-500">
              {t('community_app.deeplink_hint')}
            </p>
          </footer>
        </main>
      </div>
    </AppShell>
  );
};

export default CommunityApp;
