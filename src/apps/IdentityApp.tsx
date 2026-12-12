import React, { useState, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Download, Check, Sun, Moon, ArrowRight, Package } from 'lucide-react';
import { AppShell } from '../components/shell/AppShell';
import { siteConfig } from '../config/siteConfig';
import { useSidebarStore } from '../store/useSidebarStore';
import { useTranslation } from '../i18n';

const PANEL = 'rounded-[15px] border border-black/[0.08] dark:border-white/[0.08]';
const MUTED = 'text-neutral-500 dark:text-neutral-400';
const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 active:opacity-80 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-neutral-200';
const GHOST_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-black/[0.08] px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-black/[0.03] active:opacity-80 disabled:opacity-60 dark:border-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.04]';

const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  description: string;
  meta?: string;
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

const ModuleLink: React.FC<{ caption: string; label: string; onClick: () => void }> = ({
  caption,
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`group flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-black/[0.02] sm:p-5 dark:hover:bg-white/[0.03] ${PANEL}`}
  >
    <div className="min-w-0 space-y-1">
      <span className={`block font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>{caption}</span>
      <span className="block truncate font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
        {label}
      </span>
    </div>
    <ArrowRight
      size={15}
      className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 dark:text-neutral-500"
    />
  </button>
);

export const IdentityApp: React.FC = () => {
  const { t } = useTranslation();
  const visualIdentity = siteConfig.visualIdentity;
  const location = useLocation();
  const navigate = useNavigate();
  const { activeContextualItem, setActiveContextual } = useSidebarStore();

  const [canvasTheme, setCanvasTheme] = useState<'dark' | 'light'>('dark');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [downloadingFormat, setDownloadingFormat] = useState<string | null>(null);

  const logoMarkSvgRef = useRef<SVGSVGElement | null>(null);
  const logoFullSvgRef = useRef<SVGSVGElement | null>(null);

  // Sync active page from sidebar store or URL hash (Default: 'logo')
  const activePage = useMemo(() => {
    const raw = activeContextualItem['identity'] || '';
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'colors' || raw === 'identity-colors') {
      return 'colors';
    }
    if (hash === 'typography' || raw === 'identity-typography') {
      return 'typography';
    }
    if (hash === 'downloads' || raw === 'identity-downloads') {
      return 'downloads';
    }
    // Default: 'logo'
    return 'logo';
  }, [activeContextualItem, location.hash]);

  const switchPage = (sidebarId: string, hash: string) => {
    setActiveContextual('identity', sidebarId);
    navigate(`${location.pathname}#${hash}`, { replace: true });
  };

  const handleCopyHex = (hex: string) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
  };

  const handleDownloadSvg = (type: 'mark' | 'full') => {
    const svgEl = type === 'mark' ? logoMarkSvgRef.current : logoFullSvgRef.current;
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rasfalz-studio-${type}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = (type: 'mark' | 'full') => {
    setDownloadingFormat(type);
    const svgEl = type === 'mark' ? logoMarkSvgRef.current : logoFullSvgRef.current;
    if (!svgEl) {
      setDownloadingFormat(null);
      return;
    }
    try {
      const svgData = new XMLSerializer().serializeToString(svgEl);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      const width = type === 'mark' ? 800 : 1200;
      const height = type === 'mark' ? 800 : 400;
      canvas.width = width;
      canvas.height = height;

      img.onload = () => {
        if (ctx) {
          ctx.fillStyle = canvasTheme === 'dark' ? '#0A0A0C' : '#FAFAFA';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const link = document.createElement('a');
          link.download = `rasfalz-studio-${type}-${canvasTheme}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
        setDownloadingFormat(null);
      };

      img.onerror = () => {
        setDownloadingFormat(null);
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    } catch {
      setDownloadingFormat(null);
    }
  };

  const handleDownloadBrandKitZip = () => {
    // Generate standard brand kit package
    const brandTokens = {
      studio: 'Rasfalz Studio',
      designer: 'Miqdad Badjuber',
      release: '2026.04',
      colors: visualIdentity.colors,
      typography: visualIdentity.typography,
      guidelines: visualIdentity.guidelines,
    };

    const manifestText = `RASFALZ STUDIO // OFFICIAL BRAND IDENTITY SPECIFICATION
======================================================
Studio: ${brandTokens.studio}
Designer: ${brandTokens.designer}
Version: ${brandTokens.release}

1. CORE COLOR PALETTE:
${brandTokens.colors.map((c) => `  - ${c.name}: ${c.hex} (${c.role})`).join('\n')}

2. TYPOGRAPHY HIERARCHY:
  - Primary Font: ${brandTokens.typography.primaryFont}
  - Display Sample: "${brandTokens.typography.displaySample}"
  - Heading Sample: "${brandTokens.typography.headingSample}"
  - Body Sample: "${brandTokens.typography.bodySample}"

3. ESSENTIAL USAGE GUIDELINES:
${brandTokens.guidelines.map((g, i) => `  ${i + 1}. ${g}`).join('\n')}

======================================================
Copyright (c) ${new Date().getFullYear()} Rasfalz Studio. All rights reserved.
`;

    const blob = new Blob([manifestText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rasfalz-brand-kit.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell appId="identity">
      <div className="flex min-h-full w-full flex-1 flex-col overflow-y-auto bg-transparent text-neutral-900 select-text dark:text-[#EDEDED]">
        <main className="mx-auto w-full max-w-2xl space-y-5 p-4 pb-20 sm:p-6">
          {/* ---------------------------------------------------------------- */}
          {/* LOGO SYSTEM                                                      */}
          {/* ---------------------------------------------------------------- */}
          {activePage === 'logo' && (
            <div className="animate-fadeIn space-y-5">
              <SectionHeader
                eyebrow={t('identity_app.hub_eyebrow')}
                meta={t('identity_app.official_guidelines')}
                title={t('identity_app.title')}
                description={t('identity_app.subtitle')}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
                  {t('identity_app.logo_system_title')}
                </span>

                <div className={`inline-flex items-center gap-0.5 p-0.5 ${PANEL}`}>
                  {(['dark', 'light'] as const).map((theme) => {
                    const isActive = canvasTheme === theme;
                    const Icon = theme === 'dark' ? Moon : Sun;
                    return (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => setCanvasTheme(theme)}
                        className={`inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          isActive
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-black'
                            : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                      >
                        <Icon size={11} strokeWidth={1.75} />
                        {theme === 'dark' ? t('identity_app.dark_canvas') : t('identity_app.light_canvas')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Logomark */}
                <div className={`flex flex-col ${PANEL}`}>
                  <div className="space-y-1 p-4">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#E8212B]">
                      {t('identity_app.primary_symbol')}
                    </span>
                    <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                      {t('identity_app.logomark_title')}
                    </h2>
                    <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('identity_app.logomark_desc')}</p>
                  </div>

                  <div
                    className={`mx-4 flex h-32 items-center justify-center rounded-[10px] border sm:h-36 ${
                      canvasTheme === 'dark'
                        ? 'border-white/10 bg-[#0A0A0C]'
                        : 'border-black/10 bg-[#FAFAFA]'
                    }`}
                  >
                    <svg
                      ref={logoMarkSvgRef}
                      viewBox="0 0 100 100"
                      className="h-20 w-20 sm:h-24 sm:w-24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect
                        x="10"
                        y="10"
                        width="80"
                        height="80"
                        rx="22"
                        fill={canvasTheme === 'dark' ? '#161618' : '#FFFFFF'}
                        stroke={canvasTheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}
                        strokeWidth="2"
                      />
                      <path
                        d="M32 28H48C56.8366 28 64 34.268 64 42C64 49.732 56.8366 56 48 56H32V28Z"
                        fill={canvasTheme === 'dark' ? '#EDEDED' : '#0A0A0C'}
                      />
                      <path
                        d="M40 36V48H47C51.4183 48 55 45.3137 55 42C55 38.6863 51.4183 36 47 36H40Z"
                        fill={canvasTheme === 'dark' ? '#161618' : '#FFFFFF'}
                      />
                      <path
                        d="M46 54L64 74H52L36 56H46V54Z"
                        fill={canvasTheme === 'dark' ? '#EDEDED' : '#0A0A0C'}
                      />
                      <circle cx="68" cy="30" r="4" fill="#E8212B" />
                    </svg>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-4">
                    <button type="button" onClick={() => handleDownloadSvg('mark')} className={GHOST_BTN}>
                      <Download size={12} strokeWidth={1.75} />
                      <span>{t('identity_app.download_svg_btn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPng('mark')}
                      disabled={downloadingFormat === 'mark'}
                      className={GHOST_BTN}
                    >
                      <Download size={12} strokeWidth={1.75} />
                      <span>{downloadingFormat === 'mark' ? '…' : t('identity_app.download_png_btn')}</span>
                    </button>
                  </div>
                </div>

                {/* Logotype */}
                <div className={`flex flex-col ${PANEL}`}>
                  <div className="space-y-1 p-4">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#E8212B]">
                      {t('identity_app.full_signature')}
                    </span>
                    <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                      {t('identity_app.logotype_title')}
                    </h2>
                    <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('identity_app.logotype_desc')}</p>
                  </div>

                  <div
                    className={`mx-4 flex h-32 items-center justify-center rounded-[10px] border px-4 sm:h-36 ${
                      canvasTheme === 'dark'
                        ? 'border-white/10 bg-[#0A0A0C]'
                        : 'border-black/10 bg-[#FAFAFA]'
                    }`}
                  >
                    <svg
                      ref={logoFullSvgRef}
                      viewBox="0 0 240 80"
                      className="h-auto w-full max-w-[220px]"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect
                        x="10"
                        y="15"
                        width="50"
                        height="50"
                        rx="14"
                        fill={canvasTheme === 'dark' ? '#161618' : '#FFFFFF'}
                        stroke={canvasTheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M24 26H34C39.5228 26 44 29.9175 44 34.75C44 39.5825 39.5228 43.5 34 43.5H24V26Z"
                        fill={canvasTheme === 'dark' ? '#EDEDED' : '#0A0A0C'}
                      />
                      <path
                        d="M29 31V38.5H33C35.7614 38.5 38 36.8211 38 34.75C38 32.6789 35.7614 31 33 31H29Z"
                        fill={canvasTheme === 'dark' ? '#161618' : '#FFFFFF'}
                      />
                      <path
                        d="M33 42L44 55H36.5L26.5 43.5H33V42Z"
                        fill={canvasTheme === 'dark' ? '#EDEDED' : '#0A0A0C'}
                      />
                      <circle cx="46.5" cy="27.5" r="2.5" fill="#E8212B" />

                      <text
                        x="72"
                        y="38"
                        fill={canvasTheme === 'dark' ? '#EDEDED' : '#0A0A0C'}
                        fontSize="15"
                        fontWeight="800"
                        fontFamily="Inter, sans-serif"
                        letterSpacing="1.5"
                      >
                        RASFALZ
                      </text>
                      <text
                        x="72"
                        y="52"
                        fill={canvasTheme === 'dark' ? '#737373' : '#666666'}
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="monospace"
                        letterSpacing="2.5"
                      >
                        STUDIO // ARCHITECTURE
                      </text>
                    </svg>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-4">
                    <button type="button" onClick={() => handleDownloadSvg('full')} className={GHOST_BTN}>
                      <Download size={12} strokeWidth={1.75} />
                      <span>{t('identity_app.download_svg_btn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPng('full')}
                      disabled={downloadingFormat === 'full'}
                      className={GHOST_BTN}
                    >
                      <Download size={12} strokeWidth={1.75} />
                      <span>{downloadingFormat === 'full' ? '…' : t('identity_app.download_png_btn')}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className={`space-y-2.5 p-4 sm:p-5 ${PANEL}`}>
                <span className={`block font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                  {t('identity_app.essential_guidelines')}
                </span>
                {[t('identity_app.guideline_1'), t('identity_app.guideline_2')].map((guide, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 font-sans text-xs leading-relaxed text-neutral-600 dark:text-neutral-300"
                  >
                    <span className="font-mono text-[10px] text-[#E8212B]">0{idx + 1}</span>
                    <span>{guide}</span>
                  </div>
                ))}
              </div>

              <ModuleLink
                caption={t('identity_app.next_module')}
                label={t('identity_app.explore_colors')}
                onClick={() => switchPage('identity-colors', 'colors')}
              />
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* COLOR PALETTE                                                    */}
          {/* ---------------------------------------------------------------- */}
          {activePage === 'colors' && (
            <div className="animate-fadeIn space-y-5">
              <SectionHeader
                eyebrow={t('identity_app.tab_colors')}
                meta={t('identity_app.core_tokens_count')}
                title={t('identity_app.monochrome_title')}
                description={t('identity_app.monochrome_desc')}
              />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {visualIdentity.colors.map((color) => {
                  const isCopied = copiedHex === color.hex;
                  return (
                    <button
                      key={color.hex}
                      type="button"
                      onClick={() => handleCopyHex(color.hex)}
                      title={t('identity_app.click_to_copy_hex')}
                      className="group flex flex-col text-left"
                    >
                      <div
                        className="flex h-20 w-full items-end justify-end rounded-[10px] border border-black/[0.08] p-1.5 transition-opacity group-hover:opacity-90 sm:h-24 dark:border-white/[0.08]"
                        style={{ backgroundColor: color.hex }}
                      >
                        {isCopied && (
                          <span className="inline-flex items-center gap-1 rounded-[6px] bg-black/80 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white">
                            <Check size={9} strokeWidth={2.5} className="text-emerald-400" />
                            {t('identity_app.hex_copied')}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 min-w-0 space-y-0.5 px-0.5">
                        <span className="block truncate font-sans text-xs font-medium text-neutral-900 dark:text-[#EDEDED]">
                          {color.name}
                        </span>
                        <span className={`block truncate font-mono text-[10px] uppercase ${MUTED}`}>
                          {color.hex}
                        </span>
                        <span className={`block truncate font-mono text-[10px] ${MUTED}`}>{color.role}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <ModuleLink
                caption={t('identity_app.next_module')}
                label={t('identity_app.explore_typography')}
                onClick={() => switchPage('identity-typography', 'typography')}
              />
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* TYPOGRAPHY                                                       */}
          {/* ---------------------------------------------------------------- */}
          {activePage === 'typography' && (
            <div className="animate-fadeIn space-y-5">
              <SectionHeader
                eyebrow={t('identity_app.typography_scale')}
                meta={visualIdentity.typography.primaryFont}
                title={t('identity_app.hierarchy_title')}
                description={t('identity_app.hierarchy_desc')}
              />

              <div className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                <div className="space-y-2 p-4 sm:p-5">
                  <div className={`flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                    <span className="text-[#E8212B]">{t('identity_app.display_label')}</span>
                    <span className="truncate">{t('identity_app.display_usage')}</span>
                  </div>
                  <p className="font-sans text-xl leading-tight font-semibold tracking-tight text-neutral-900 sm:text-3xl dark:text-[#EDEDED]">
                    “{visualIdentity.typography.displaySample}”
                  </p>
                </div>

                <div className="space-y-2 p-4 sm:p-5">
                  <div className={`flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                    <span className="text-neutral-900 dark:text-white">{t('identity_app.heading_label')}</span>
                    <span className="truncate">{t('identity_app.heading_usage')}</span>
                  </div>
                  <p className="font-sans text-base leading-snug font-medium text-neutral-900 sm:text-xl dark:text-[#EDEDED]">
                    “{visualIdentity.typography.headingSample}”
                  </p>
                </div>

                <div className="space-y-2 p-4 sm:p-5">
                  <div className={`flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                    <span className="text-neutral-700 dark:text-neutral-300">{t('identity_app.body_label')}</span>
                    <span className="truncate">{t('identity_app.body_usage')}</span>
                  </div>
                  <p className={`max-w-xl font-sans text-sm leading-relaxed ${MUTED}`}>
                    “{visualIdentity.typography.bodySample}”
                  </p>
                </div>
              </div>

              <ModuleLink
                caption={t('identity_app.next_module')}
                label={t('identity_app.explore_downloads')}
                onClick={() => switchPage('identity-downloads', 'downloads')}
              />
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* BRAND ASSETS                                                     */}
          {/* ---------------------------------------------------------------- */}
          {activePage === 'downloads' && (
            <div className="animate-fadeIn space-y-5">
              <SectionHeader
                eyebrow={t('identity_app.bundle_eyebrow')}
                title={t('identity_app.bundle_title')}
                description={t('identity_app.bundle_desc')}
              />

              <div className={`space-y-4 p-4 sm:p-5 ${PANEL}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Package size={16} strokeWidth={1.75} className={`shrink-0 ${MUTED}`} />
                    <div className="min-w-0">
                      <h2 className="truncate font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                        {t('identity_app.complete_kit_title')}
                      </h2>
                      <span className={`block truncate font-mono text-[10px] uppercase ${MUTED}`}>
                        {t('identity_app.complete_kit_specs')}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadBrandKitZip}
                    className={`${PRIMARY_BTN} shrink-0`}
                  >
                    <Download size={13} strokeWidth={1.75} />
                    <span>{t('identity_app.download_kit_btn')}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-black/[0.08] pt-3 dark:border-white/[0.08]">
                  {[t('identity_app.spec_svg'), t('identity_app.spec_hex'), t('identity_app.spec_typography')].map(
                    (spec) => (
                      <span
                        key={spec}
                        className="rounded-[10px] border border-black/[0.08] px-2 py-1 font-mono text-[10px] uppercase tracking-wide text-neutral-600 dark:border-white/[0.08] dark:text-neutral-300"
                      >
                        {spec}
                      </span>
                    )
                  )}
                </div>
              </div>

              <ModuleLink
                caption={t('identity_app.back_to_start')}
                label={t('identity_app.review_logo_canvas')}
                onClick={() => switchPage('identity-logo', 'logo')}
              />
            </div>
          )}
        </main>
      </div>
    </AppShell>
  );
};

export default IdentityApp;
