import React, { useState, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Copy,
  Check,
  Download,
  ArrowUpRight,
  CreditCard,
  QrCode,
  Globe,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { AppShell } from '../components/shell/AppShell';
import { siteConfig, DonationConfig, DonationPlatform } from '../config/siteConfig';
import { useSidebarStore } from '../store/useSidebarStore';
import { useTranslation } from '../i18n';

// Default safe fallback if configuration is missing
const DEFAULT_DONATION: DonationConfig = {
  title: 'Support Independent Craftsmanship',
  subtitle:
    'Dukungan Anda mendanai riset desain independen, pustaka komponen open-source, dan resource kreatif gratis.',
  qrisImage: '/images/qris-rasfalz.png',
  bankAccount: {
    bankName: 'Bank Central Asia (BCA)',
    accountNumber: '8720194821',
    accountName: 'Rasfalz Studio / Miqdad Badjuber',
    qrisNmid: 'ID10200839210',
  },
  internationalUrl: 'https://paypal.me/rasfalz',
  platforms: [
    {
      id: 'saweria',
      name: 'Saweria',
      handle: 'saweria.co/rasfalz',
      url: 'https://saweria.co/rasfalz',
      description: 'Dukungan lokal fleksibel via QRIS (GoPay, OVO, DANA, LinkAja, ShopeePay) & e-wallet.',
      badge: 'QRIS & E-WALLET',
      color: '#FFA800',
    },
    {
      id: 'trakteer',
      name: 'Trakteer',
      handle: 'trakteer.id/rasfalz',
      url: 'https://trakteer.id/rasfalz',
      description: 'Apresiasi karya & riset independen dengan ragam opsi reward dan traktiran kreator.',
      badge: 'KREATOR HUB',
      color: '#BE1E2D',
    },
    {
      id: 'sociabuzz',
      name: 'SociaBuzz Tribe',
      handle: 'sociabuzz.com/rasfalz',
      url: 'https://sociabuzz.com/rasfalz',
      description: 'Tip & dukungan langsung dengan multi-payment channel dan pesan apresiasi pribadi.',
      badge: 'MULTI-PAYMENT',
      color: '#2BB673',
    },
  ],
};

const PANEL = 'rounded-[15px] border border-black/[0.08] dark:border-white/[0.08]';
const MUTED = 'text-neutral-500 dark:text-neutral-400';
const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 active:opacity-80 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-neutral-200';
const GHOST_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-black/[0.08] px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-black/[0.03] active:opacity-80 dark:border-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.04]';

const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  description: string;
  meta?: React.ReactNode;
}> = ({ eyebrow, title, description, meta }) => (
  <header className="space-y-4 border-b border-black/[0.08] pb-5 dark:border-white/[0.08]">
    <div className={`flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
      <span className="flex min-w-0 items-center gap-2">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8212B]" />
        <span className="truncate">{eyebrow}</span>
      </span>
      {meta ? <span className="shrink-0">{meta}</span> : null}
    </div>
    <div className="max-w-xl space-y-2">
      <h1 className="font-sans text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl dark:text-[#EDEDED]">
        {title}
      </h1>
      <p className={`font-sans text-sm leading-relaxed ${MUTED}`}>{description}</p>
    </div>
  </header>
);

export const DonationApp: React.FC = () => {
  const { t } = useTranslation();
  const donation = (siteConfig as any)?.donation || DEFAULT_DONATION;
  const { bankAccount, internationalUrl, platforms = DEFAULT_DONATION.platforms } = donation;

  const localizedPlatforms = useMemo(() => {
    return platforms.map((platform: DonationPlatform) => {
      let desc = platform.description;
      if (platform.id === 'saweria') desc = t('donation_app.saweria_desc');
      else if (platform.id === 'trakteer') desc = t('donation_app.trakteer_desc');
      else if (platform.id === 'sociabuzz') desc = t('donation_app.sociabuzz_desc');
      return { ...platform, description: desc };
    });
  }, [platforms, t]);

  const location = useLocation();
  const navigate = useNavigate();
  const { activeContextualItem, setActiveContextual } = useSidebarStore();

  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedPlatformId, setCopiedPlatformId] = useState<string | null>(null);
  const [downloadingQRIS, setDownloadingQRIS] = useState(false);
  const qrisSvgRef = useRef<SVGSVGElement | null>(null);

  // Tentukan halaman aktif dari sidebar store atau URL hash (Default: 'backing')
  const activePage = useMemo(() => {
    const raw = activeContextualItem['donation'] || '';
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'links' || hash === 'tiers' || raw === 'donation-links' || raw === 'donation-tiers') {
      return 'links';
    }
    // Default: 'backing'
    return 'backing';
  }, [activeContextualItem, location.hash]);

  const switchPage = (sidebarId: string, hash: string) => {
    setActiveContextual('donation', sidebarId);
    navigate(`${location.pathname}#${hash}`, { replace: true });
  };

  const handleCopyAccount = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(bankAccount.accountNumber);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCopyPlatformUrl = (id: string, url: string) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(url);
    setCopiedPlatformId(id);
    setTimeout(() => setCopiedPlatformId(null), 2000);
  };

  const handleDownloadQRIS = () => {
    setDownloadingQRIS(true);
    try {
      const svg = qrisSvgRef.current;
      if (!svg) {
        setDownloadingQRIS(false);
        return;
      }
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      canvas.width = 800;
      canvas.height = 800;

      img.onload = () => {
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, 800, 800);
          ctx.drawImage(img, 0, 0, 800, 800);
          const link = document.createElement('a');
          link.download = 'QRIS-Rasfalz-Studio.png';
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
        setDownloadingQRIS(false);
      };

      img.onerror = () => {
        setDownloadingQRIS(false);
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    } catch {
      setDownloadingQRIS(false);
    }
  };

  return (
    <AppShell appId="donation">
      <div className="flex min-h-full w-full flex-1 flex-col overflow-y-auto bg-transparent text-neutral-900 select-text dark:text-[#EDEDED]">
        <main className="mx-auto w-full max-w-2xl space-y-6 p-4 pb-20 sm:p-6">
          {/* ============================================================= */}
          {/* HALAMAN 1: PATRONAGE HUB (#backing)                           */}
          {/* ============================================================= */}
          {activePage === 'backing' && (
            <div className="animate-fadeIn space-y-5">
              <SectionHeader
                eyebrow={t('donation_app.patronage_header')}
                meta={
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={11} className="text-emerald-500 dark:text-emerald-400" />
                    {t('donation_app.verified_studio')}
                  </span>
                }
                title={t('donation_app.title')}
                description={t('donation_app.subtitle')}
              />

              <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 px-1 font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                <span>{t('donation_app.no_ads')}</span>
                <span aria-hidden>·</span>
                <span>{t('donation_app.no_sponsors')}</span>
                <span aria-hidden>·</span>
                <span>{t('donation_app.independent_100')}</span>
              </div>

              {/* QRIS + Bank + International dalam satu panel */}
              <section className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                {/* QRIS */}
                <div className="flex flex-col items-center gap-3 p-4 sm:p-5">
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
                      <QrCode size={12} className="text-[#E8212B]" />
                      {t('donation_app.qris_universal')}
                    </span>
                    <span className={`shrink-0 font-mono text-[10px] ${MUTED}`}>
                      NMID: {bankAccount.qrisNmid || 'ID10200839210'}
                    </span>
                  </div>

                  <div className="rounded-[15px] border border-black/[0.08] bg-white p-2.5 dark:border-white/[0.08]">
                    <svg
                      ref={qrisSvgRef}
                      id="studio-qris-svg"
                      className="h-44 w-44 sm:h-52 sm:w-52"
                      viewBox="0 0 120 120"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="120" height="120" fill="white" />
                      <text x="60" y="11" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#000000" fontFamily="sans-serif">
                        QRIS STANDAR NASIONAL
                      </text>

                      <rect x="10" y="18" width="28" height="28" rx="3" fill="black" />
                      <rect x="14" y="22" width="20" height="20" rx="2" fill="white" />
                      <rect x="18" y="26" width="12" height="12" rx="1" fill="black" />

                      <rect x="82" y="18" width="28" height="28" rx="3" fill="black" />
                      <rect x="86" y="22" width="20" height="20" rx="2" fill="white" />
                      <rect x="90" y="26" width="12" height="12" rx="1" fill="black" />

                      <rect x="10" y="74" width="28" height="28" rx="3" fill="black" />
                      <rect x="14" y="78" width="20" height="20" rx="2" fill="white" />
                      <rect x="18" y="82" width="12" height="12" rx="1" fill="black" />

                      <rect x="86" y="78" width="18" height="18" rx="2" fill="black" />
                      <rect x="90" y="82" width="10" height="10" rx="1" fill="white" />
                      <rect x="93" y="85" width="4" height="4" fill="black" />

                      <rect x="44" y="20" width="5" height="5" fill="black" />
                      <rect x="52" y="20" width="5" height="5" fill="black" />
                      <rect x="68" y="20" width="5" height="5" fill="black" />
                      <rect x="44" y="28" width="5" height="5" fill="black" />
                      <rect x="60" y="28" width="5" height="5" fill="black" />
                      <rect x="44" y="36" width="5" height="5" fill="black" />
                      <rect x="52" y="36" width="5" height="5" fill="black" />
                      <rect x="68" y="36" width="5" height="5" fill="black" />

                      <rect x="20" y="52" width="5" height="5" fill="black" />
                      <rect x="28" y="52" width="5" height="5" fill="black" />
                      <rect x="44" y="52" width="5" height="5" fill="black" />
                      <rect x="68" y="52" width="5" height="5" fill="black" />
                      <rect x="84" y="52" width="5" height="5" fill="black" />
                      <rect x="92" y="52" width="5" height="5" fill="black" />

                      <rect x="53" y="53" width="14" height="14" rx="3" fill="#121214" />
                      <circle cx="60" cy="60" r="3" fill="#E8212B" />

                      <rect x="20" y="60" width="5" height="5" fill="black" />
                      <rect x="36" y="60" width="5" height="5" fill="black" />
                      <rect x="76" y="60" width="5" height="5" fill="black" />
                      <rect x="92" y="60" width="5" height="5" fill="black" />

                      <rect x="44" y="68" width="5" height="5" fill="black" />
                      <rect x="60" y="68" width="5" height="5" fill="black" />
                      <rect x="68" y="68" width="5" height="5" fill="black" />

                      <rect x="44" y="76" width="5" height="5" fill="black" />
                      <rect x="52" y="76" width="5" height="5" fill="black" />
                      <rect x="68" y="76" width="5" height="5" fill="black" />
                      <rect x="44" y="84" width="5" height="5" fill="black" />
                      <rect x="60" y="84" width="5" height="5" fill="black" />
                      <rect x="44" y="92" width="5" height="5" fill="black" />
                      <rect x="68" y="92" width="5" height="5" fill="black" />

                      <text x="60" y="112" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#000000" fontFamily="sans-serif">
                        RASFALZ STUDIO
                      </text>
                    </svg>
                  </div>

                  <button onClick={handleDownloadQRIS} disabled={downloadingQRIS} className={`${GHOST_BTN} w-full`}>
                    <Download size={13} strokeWidth={1.75} />
                    <span>{downloadingQRIS ? t('donation_app.qris_processing') : t('donation_app.qris_download_btn')}</span>
                  </button>
                  <p className={`text-center font-mono text-[10px] leading-relaxed ${MUTED}`}>
                    {t('donation_app.qris_scan_apps')}
                  </p>
                </div>

                {/* Bank transfer */}
                <div className="space-y-3 p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <CreditCard size={13} className={MUTED} />
                    <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                      {t('donation_app.direct_transfer')}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0 space-y-1">
                      <span className="block font-mono text-[11px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                        {bankAccount.bankName}
                      </span>
                      <span className="block font-mono text-xl font-semibold tracking-wider text-neutral-900 sm:text-2xl dark:text-white">
                        {bankAccount.accountNumber}
                      </span>
                      <span className={`block font-mono text-[11px] ${MUTED}`}>
                        {t('donation_app.account_name')}: {bankAccount.accountName}
                      </span>
                    </div>
                    <button onClick={handleCopyAccount} className={`${PRIMARY_BTN} shrink-0`}>
                      {copiedAccount ? (
                        <>
                          <Check size={13} strokeWidth={2} className="text-emerald-400" />
                          <span>{t('donation_app.copied')}</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} strokeWidth={1.75} />
                          <span>{t('donation_app.copy_account_btn')}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('donation_app.bank_details_desc')}</p>
                </div>

                {/* International */}
                <div className="space-y-3 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <Globe size={13} className={MUTED} />
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
                        {t('donation_app.intl_backers')}
                      </span>
                    </span>
                    <span className={`shrink-0 font-mono text-[10px] ${MUTED}`}>USD / EUR / SGD</span>
                  </div>
                  <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('donation_app.intl_desc_cards')}</p>
                  <a href={internationalUrl} target="_blank" rel="noopener noreferrer" className={GHOST_BTN}>
                    <span>{t('donation_app.support_paypal_card')}</span>
                    <ArrowUpRight size={12} strokeWidth={1.75} />
                  </a>
                </div>
              </section>

              {/* Navigasi ke halaman Link Donasi */}
              <button
                onClick={() => switchPage('donation-links', 'links')}
                className={`group flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-black/[0.02] sm:p-5 dark:hover:bg-white/[0.03] ${PANEL}`}
              >
                <div className="min-w-0 space-y-1">
                  <span className={`block font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                    {t('donation_app.alt_platform')}
                  </span>
                  <span className="block font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                    {t('donation_app.support_via_platforms')}
                  </span>
                  <p className={`truncate font-sans text-xs ${MUTED}`}>{t('donation_app.alt_platform_desc')}</p>
                </div>
                <ArrowRight
                  size={15}
                  className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 dark:text-neutral-500"
                />
              </button>
            </div>
          )}

          {/* ============================================================= */}
          {/* HALAMAN 2: LINK DONASI (#links)                               */}
          {/* ============================================================= */}
          {activePage === 'links' && (
            <div className="animate-fadeIn space-y-5">
              <SectionHeader
                eyebrow={t('donation_app.gateways_eyebrow')}
                meta={t('donation_app.gateways_count')}
                title={t('donation_app.platforms_page_title')}
                description={t('donation_app.platforms_page_desc')}
              />

              <section className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                {localizedPlatforms.map((platform: DonationPlatform) => {
                  const isCopied = copiedPlatformId === platform.id;
                  return (
                    <div key={platform.id} className="space-y-3 p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: platform.color || '#9CA3AF' }}
                          />
                          <h2 className="truncate font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                            {platform.name}
                          </h2>
                        </div>
                        <span className={`shrink-0 font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                          {platform.badge}
                        </span>
                      </div>

                      <p className={`truncate font-mono text-[11px] ${MUTED}`}>{platform.handle}</p>
                      <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{platform.description}</p>

                      <div className="flex flex-wrap items-center gap-2">
                        <a href={platform.url} target="_blank" rel="noopener noreferrer" className={PRIMARY_BTN}>
                          <span>{t('donation_app.open_platform', { name: platform.name })}</span>
                          <ExternalLink size={12} strokeWidth={1.75} />
                        </a>
                        <button onClick={() => handleCopyPlatformUrl(platform.id, platform.url)} className={GHOST_BTN}>
                          {isCopied ? (
                            <>
                              <Check size={12} strokeWidth={2} className="text-emerald-500 dark:text-emerald-400" />
                              <span>{t('donation_app.link_copied')}</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} strokeWidth={1.75} />
                              <span>{t('donation_app.copy_link')}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </section>

              <div className={`flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5 ${PANEL}`}>
                <div className="min-w-0 space-y-1">
                  <span className="block font-sans text-xs font-medium text-neutral-900 dark:text-[#EDEDED]">
                    {t('donation_app.prefer_direct')}
                  </span>
                  <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('donation_app.prefer_direct_desc')}</p>
                </div>
                <button
                  onClick={() => switchPage('donation-backing', 'backing')}
                  className={`${GHOST_BTN} shrink-0`}
                >
                  <span>{t('donation_app.open_qris_bca')}</span>
                  <ArrowRight size={12} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </AppShell>
  );
};

export default DonationApp;
