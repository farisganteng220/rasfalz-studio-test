import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  ExternalLink,
  Check,
  Copy,
  Sparkles,
  Store,
  MessageSquare,
  Layers,
  Code2,
  Palette,
  Package,
} from 'lucide-react';
import { siteConfig, ShopProduct } from '../config/siteConfig';
import { fetchServerProducts } from '../lib/serverContent';
import { AppShell } from '../components/shell/AppShell';
import { useSidebarStore } from '../store/useSidebarStore';
import { useDeviceStore } from '../store/useDeviceStore';
import { useTranslation } from '../i18n';

const WHATSAPP_NUMBER = '6281234567890';
const TELEGRAM_USERNAME = 'rasfalz';

interface CommissionTier {
  id: string;
  title: string;
  category: string;
  startingPrice: string;
  duration: string;
  description: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  deliverables: string[];
}

type ShopTabId = 'products' | 'stores' | 'commission' | 'contact';

interface ShopTabMeta {
  id: ShopTabId;
  label: string;
  counter: string;
  title: string;
  eyebrow: string;
  description: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}

const PANEL = 'rounded-[15px] border border-black/[0.08] dark:border-white/[0.08]';
const MUTED = 'text-neutral-500 dark:text-neutral-400';
const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 active:opacity-80 dark:bg-white dark:text-black dark:hover:bg-neutral-200';
const GHOST_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-black/[0.08] px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-black/[0.03] active:opacity-80 dark:border-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.04]';

const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  description: string;
  meta?: string;
}> = ({ eyebrow, title, description, meta }) => (
  <header className="space-y-4 border-b border-black/[0.08] pb-5 dark:border-white/[0.08]">
    <div className={`flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
      <span className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E8212B]" />
        {eyebrow}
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

export const ShopApp: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { playHapticClick } = useDeviceStore();
  const { activeContextualItem, setActiveContextual } = useSidebarStore();

  const commissionTiers: CommissionTier[] = useMemo(
    () => [
      {
        id: 'tier-uiux',
        title: t('shop_app.tier_uiux_title'),
        category: t('shop_app.tier_uiux_category'),
        startingPrice: t('shop_app.tier_uiux_price'),
        duration: t('shop_app.tier_uiux_duration'),
        description: t('shop_app.tier_uiux_desc'),
        icon: Layers,
        deliverables: [
          t('shop_app.tier_uiux_d1'),
          t('shop_app.tier_uiux_d2'),
          t('shop_app.tier_uiux_d3'),
          t('shop_app.tier_uiux_d4'),
        ],
      },
      {
        id: 'tier-frontend',
        title: t('shop_app.tier_frontend_title'),
        category: t('shop_app.tier_frontend_category'),
        startingPrice: t('shop_app.tier_frontend_price'),
        duration: t('shop_app.tier_frontend_duration'),
        description: t('shop_app.tier_frontend_desc'),
        icon: Code2,
        deliverables: [
          t('shop_app.tier_frontend_d1'),
          t('shop_app.tier_frontend_d2'),
          t('shop_app.tier_frontend_d3'),
          t('shop_app.tier_frontend_d4'),
        ],
      },
      {
        id: 'tier-branding',
        title: t('shop_app.tier_branding_title'),
        category: t('shop_app.tier_branding_category'),
        startingPrice: t('shop_app.tier_branding_price'),
        duration: t('shop_app.tier_branding_duration'),
        description: t('shop_app.tier_branding_desc'),
        icon: Palette,
        deliverables: [
          t('shop_app.tier_branding_d1'),
          t('shop_app.tier_branding_d2'),
          t('shop_app.tier_branding_d3'),
          t('shop_app.tier_branding_d4'),
        ],
      },
    ],
    [t]
  );

  const shopTabs: Record<ShopTabId, ShopTabMeta> = useMemo(
    () => ({
      products: {
        id: 'products',
        label: t('shop_app.tab_products_label'),
        counter: t('shop_app.tab_products_counter'),
        title: t('shop_app.tab_products_title'),
        eyebrow: t('shop_app.tab_products_eyebrow'),
        description: t('shop_app.tab_products_desc'),
        icon: Package,
      },
      stores: {
        id: 'stores',
        label: t('shop_app.tab_stores_label'),
        counter: t('shop_app.tab_stores_counter'),
        title: t('shop_app.tab_stores_title'),
        eyebrow: t('shop_app.tab_stores_eyebrow'),
        description: t('shop_app.tab_stores_desc'),
        icon: Store,
      },
      commission: {
        id: 'commission',
        label: t('shop_app.tab_commission_label'),
        counter: t('shop_app.tab_commission_counter'),
        title: t('shop_app.tab_commission_title'),
        eyebrow: t('shop_app.tab_commission_eyebrow'),
        description: t('shop_app.tab_commission_desc'),
        icon: Sparkles,
      },
      contact: {
        id: 'contact',
        label: t('shop_app.tab_contact_label'),
        counter: t('shop_app.tab_contact_counter'),
        title: t('shop_app.tab_contact_title'),
        eyebrow: t('shop_app.tab_contact_eyebrow'),
        description: t('shop_app.tab_contact_desc'),
        icon: MessageSquare,
      },
    }),
    [t]
  );

  // Navigation tab: 'products' | 'stores' | 'commission' | 'contact'
  const activeTab: ShopTabId = useMemo(() => {
    const raw = (activeContextualItem['shop'] || '').toLowerCase();
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'online-stores' || hash === 'stores' || raw === 'shop-stores') return 'stores';
    if (hash === 'commission' || raw === 'shop-commission') return 'commission';
    if (hash === 'contact' || raw === 'shop-contact') return 'contact';
    return 'products';
  }, [activeContextualItem, location.hash]);

  const handleTabChange = (tab: ShopTabId) => {
    playHapticClick?.();
    const sidebarMap: Record<ShopTabId, string> = {
      products: 'shop-products',
      stores: 'shop-stores',
      commission: 'shop-commission',
      contact: 'shop-contact',
    };
    const hashMap: Record<ShopTabId, string> = {
      products: 'products',
      stores: 'online-stores',
      commission: 'commission',
      contact: 'contact',
    };
    setActiveContextual('shop', sidebarMap[tab]);
    navigate(`${location.pathname}#${hashMap[tab]}`, { replace: true });
  };

  // State: Quick View Product Modal
  const [quickViewProduct, setQuickViewProduct] = useState<ShopProduct | null>(null);

  // State: Clipboard Feedback
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  // Products & packages added from the Telegram bot, merged with the static catalog.
  const [serverProducts, setServerProducts] = useState<ShopProduct[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const items = await fetchServerProducts();
      if (active) setServerProducts(items);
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

  const products = useMemo(() => {
    const seen = new Set(serverProducts.map((product) => product.id));
    return [...serverProducts, ...siteConfig.shop.products.filter((product) => !seen.has(product.id))];
  }, [serverProducts]);

  const copyToClipboard = (text: string, id: string) => {
    playHapticClick?.();
    navigator.clipboard?.writeText(text);
    setCopiedItem(id);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  // Close Quick View with Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fade = {
    initial: { opacity: 0, y: shouldReduceMotion ? 0 : 6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: shouldReduceMotion ? 0 : -4 },
    transition: { duration: 0.18 },
  };

  return (
    <AppShell
      appId="shop"
      onNavigate={(target) => {
        const clean = target.replace('#', '').toLowerCase();
        if (clean === 'shop-stores' || clean === 'online-stores' || clean === 'stores') {
          handleTabChange('stores');
        } else if (clean === 'shop-commission' || clean === 'commission') {
          handleTabChange('commission');
        } else if (clean === 'shop-contact' || clean === 'contact') {
          handleTabChange('contact');
        } else {
          handleTabChange('products');
        }
      }}
    >
      <div className="relative flex h-full min-h-0 w-full flex-1 flex-col overflow-y-auto overflow-x-hidden bg-transparent font-sans text-neutral-900 select-none dark:text-[#EDEDED]">
        <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 p-4 sm:p-6">
          <AnimatePresence mode="wait">
            {/* ---------------------------------------------------------------- */}
            {/* PRODUCTS                                                         */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === 'products' && (
              <motion.div key="products-tab" {...fade} className="space-y-5 pb-10">
                <SectionHeader
                  eyebrow={t('shop_app.badge') || 'KATALOG PRODUK & ASET RESMI'}
                  meta={t('shop_app.curated_works_count', { count: products.length })}
                  title={t('shop_app.title') || 'Toko Aset Studio'}
                  description={
                    t('shop_app.subtitle') ||
                    'Sistem desain profesional, pustaka ikon presisi, dan aset digital pilihan untuk kreator.'
                  }
                />

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {products.map((product) => (
                    <article
                      key={product.id}
                      onClick={() => {
                        playHapticClick?.();
                        setQuickViewProduct(product);
                      }}
                      className="group flex cursor-pointer flex-col"
                    >
                      <div
                        className={`aspect-square w-full overflow-hidden bg-neutral-100 dark:bg-[#161618] ${PANEL}`}
                      >
                        {product.videoUrl ? (
                          <video
                            src={product.videoUrl}
                            poster={product.coverImage || undefined}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                          />
                        ) : (
                          <img
                            src={product.coverImage}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                          />
                        )}
                      </div>

                      <div className="mt-2.5 space-y-1 px-0.5">
                        <h2 className="truncate font-sans text-xs font-medium text-neutral-900 sm:text-sm dark:text-[#EDEDED]">
                          {product.name}
                        </h2>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className={`min-w-0 truncate font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                            {product.category}
                          </span>
                          <span className="shrink-0 font-mono text-xs font-semibold text-neutral-900 dark:text-white">
                            {product.price}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* ONLINE STORES                                                    */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === 'stores' && (
              <motion.div key="stores-tab" {...fade} className="space-y-5 pb-10">
                <SectionHeader
                  eyebrow={t('shop_app.stores_eyebrow')}
                  title={t('shop_app.stores_title')}
                  description={t('shop_app.stores_subtitle')}
                />

                <div className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                  {/* SociaBuzz */}
                  <div className="space-y-3 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                        {t('shop_app.store_sb_title')}
                      </h2>
                      <span className={`shrink-0 font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                        {t('shop_app.store_domestic_badge')}
                      </span>
                    </div>
                    <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('shop_app.store_sb_desc')}</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className={`font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                        {t('shop_app.store_domestic_payments')}
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href="https://sociabuzz.com/rasfalz/shop"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => playHapticClick?.()}
                          className={PRIMARY_BTN}
                        >
                          <span>{t('shop_app.store_sb_btn')}</span>
                          <ExternalLink size={12} strokeWidth={1.75} />
                        </a>
                        <button
                          onClick={() => copyToClipboard('https://sociabuzz.com/rasfalz/shop', 'sb')}
                          className={`${GHOST_BTN} px-2.5`}
                          title={t('shop_app.copy_link_title')}
                        >
                          {copiedItem === 'sb' ? (
                            <Check size={13} strokeWidth={2} className="text-[#E8212B]" />
                          ) : (
                            <Copy size={13} strokeWidth={1.75} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Payhip */}
                  <div className="space-y-3 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                        {t('shop_app.store_payhip_title')}
                      </h2>
                      <span className={`shrink-0 font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                        {t('shop_app.store_global_badge')}
                      </span>
                    </div>
                    <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('shop_app.store_payhip_desc')}</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className={`font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                        {t('shop_app.store_global_payments')}
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href="https://payhip.com/rasfalz"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => playHapticClick?.()}
                          className={PRIMARY_BTN}
                        >
                          <span>{t('shop_app.store_payhip_btn')}</span>
                          <ExternalLink size={12} strokeWidth={1.75} />
                        </a>
                        <button
                          onClick={() => copyToClipboard('https://payhip.com/rasfalz', 'payhip')}
                          className={`${GHOST_BTN} px-2.5`}
                          title={t('shop_app.copy_link_title')}
                        >
                          {copiedItem === 'payhip' ? (
                            <Check size={13} strokeWidth={2} className="text-[#E8212B]" />
                          ) : (
                            <Copy size={13} strokeWidth={1.75} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* COMMISSION                                                       */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === 'commission' && (
              <motion.div key="commission-tab" {...fade} className="space-y-5 pb-10">
                <SectionHeader
                  eyebrow={t('shop_app.tab_commission_eyebrow')}
                  title={t('shop_app.tab_commission_title')}
                  description={t('shop_app.tab_commission_desc')}
                />

                <div className="space-y-3">
                  {commissionTiers.map((tier) => {
                    const IconComp = tier.icon;
                    return (
                      <div key={tier.id} className={`space-y-4 p-4 sm:p-5 ${PANEL}`}>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <IconComp size={14} strokeWidth={1.75} className={`shrink-0 ${MUTED}`} />
                            <span className={`truncate font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                              {tier.category}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono text-xs font-semibold text-neutral-900 dark:text-white">
                            {tier.startingPrice}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                            {tier.title}
                          </h2>
                          <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{tier.description}</p>
                        </div>

                        <ul className="space-y-1.5 border-t border-black/[0.08] pt-3 dark:border-white/[0.08]">
                          {tier.deliverables.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                              <Check size={12} strokeWidth={2} className="mt-0.5 shrink-0 text-[#E8212B]" />
                              <span className="leading-snug">{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className={`font-mono text-[10px] uppercase tracking-wide ${MUTED}`}>
                            {t('shop_app.timeline_prefix', { duration: tier.duration })}
                          </span>
                          <a
                            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                              t('shop_app.wa_tier_order_msg', { title: tier.title, price: tier.startingPrice })
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => playHapticClick?.()}
                            className={PRIMARY_BTN}
                          >
                            {t('shop_app.brief_wa')}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={`flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5 ${PANEL}`}>
                  <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>
                    {t('shop_app.custom_project_desc')}
                  </p>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      t('shop_app.wa_custom_project_msg')
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playHapticClick?.()}
                    className={`${GHOST_BTN} shrink-0`}
                  >
                    {t('shop_app.chat_studio_wa')}
                  </a>
                </div>
              </motion.div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* CONTACT                                                          */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === 'contact' && (
              <motion.div key="contact-tab" {...fade} className="space-y-5 pb-10">
                <SectionHeader
                  eyebrow={t('shop_app.channels_eyebrow')}
                  title={t('shop_app.channels_title')}
                  description={t('shop_app.channels_subtitle')}
                />

                <div className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                  {/* WhatsApp */}
                  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>WhatsApp</span>
                        <span className="font-mono text-[10px] text-[#E8212B]">{t('shop_app.wa_badge')}</span>
                      </div>
                      <p className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                        +62 812-3456-7890
                      </p>
                      <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('shop_app.wa_desc')}</p>
                    </div>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playHapticClick?.()}
                      className={`${PRIMARY_BTN} shrink-0`}
                    >
                      {t('shop_app.send_message')}
                    </a>
                  </div>

                  {/* Telegram */}
                  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>Telegram</span>
                        <span className={`font-mono text-[10px] ${MUTED}`}>{t('shop_app.tg_badge')}</span>
                      </div>
                      <p className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                        @{TELEGRAM_USERNAME}
                      </p>
                      <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('shop_app.tg_desc')}</p>
                    </div>
                    <a
                      href={`https://t.me/${TELEGRAM_USERNAME}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playHapticClick?.()}
                      className={`${GHOST_BTN} shrink-0`}
                    >
                      {t('shop_app.open_telegram')}
                    </a>
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                          {t('shop_app.email_title')}
                        </span>
                        <span className={`font-mono text-[10px] ${MUTED}`}>{t('shop_app.email_badge')}</span>
                      </div>
                      <p className="truncate font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                        hello@rasfalz.studio
                      </p>
                      <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{t('shop_app.email_desc')}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard('hello@rasfalz.studio', 'email')}
                      className={`${GHOST_BTN} shrink-0`}
                    >
                      {copiedItem === 'email' ? t('shop_app.copied') : t('shop_app.copy_email')}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="px-6 py-5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 select-none dark:text-neutral-500">
          Rasfalz Studio Atelier • Commerce 2026
        </footer>

        {/* ---------------------------------------------------------------- */}
        {/* PRODUCT QUICK VIEW                                                */}
        {/* ---------------------------------------------------------------- */}
        <AnimatePresence>
          {quickViewProduct && (
            <motion.div
              key="quick-view-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label={quickViewProduct.name}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
              onClick={() => setQuickViewProduct(null)}
            >
              <motion.div
                key="quick-view-dialog"
                initial={{ opacity: 0, scale: 0.97, y: shouldReduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ type: 'spring', damping: 30, stiffness: 320 }}
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[15px] border border-black/[0.08] bg-white text-neutral-900 shadow-2xl select-text dark:border-white/[0.08] dark:bg-[#121316] dark:text-white"
              >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/[0.08] px-4 py-3 dark:border-white/[0.08]">
                  <span className={`truncate font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                    {quickViewProduct.category}
                  </span>
                  <button
                    onClick={() => {
                      playHapticClick?.();
                      setQuickViewProduct(null);
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-black/[0.04] hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    aria-label={t('shop_app.close_modal')}
                  >
                    <X size={14} strokeWidth={1.75} />
                  </button>
                </div>

                <div className="space-y-4 overflow-y-auto p-4 sm:p-5">
                  <div className={`aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-[#161618] ${PANEL}`}>
                    {quickViewProduct.videoUrl ? (
                      <video
                        src={quickViewProduct.videoUrl}
                        poster={quickViewProduct.coverImage || undefined}
                        autoPlay
                        muted
                        loop
                        playsInline
                        controls
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={quickViewProduct.coverImage}
                        alt={quickViewProduct.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="font-sans text-base font-medium text-neutral-900 dark:text-[#EDEDED]">
                        {quickViewProduct.name}
                      </h2>
                      <span className="shrink-0 font-mono text-sm font-semibold text-neutral-900 dark:text-white">
                        {quickViewProduct.price}
                      </span>
                    </div>
                    <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>
                      {quickViewProduct.description}
                    </p>
                  </div>

                  <ul className="space-y-1.5 border-t border-black/[0.08] pt-3 dark:border-white/[0.08]">
                    {[t('shop_app.license_lifetime'), t('shop_app.ready_format'), t('shop_app.direct_support')].map(
                      (line, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 font-mono text-[11px] text-neutral-600 dark:text-neutral-300"
                        >
                          <Check size={12} strokeWidth={2} className="mt-0.5 shrink-0 text-[#E8212B]" />
                          <span>{line}</span>
                        </li>
                      )
                    )}
                  </ul>

                  <div className="flex items-center gap-2 border-t border-black/[0.08] pt-3 dark:border-white/[0.08]">
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        t('shop_app.wa_product_order_msg', {
                          name: quickViewProduct.name,
                          id: quickViewProduct.id.toUpperCase(),
                          price: quickViewProduct.price,
                        })
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        playHapticClick?.();
                        setQuickViewProduct(null);
                      }}
                      className={`${PRIMARY_BTN} flex-1 py-2.5`}
                    >
                      <MessageSquare size={13} strokeWidth={1.75} />
                      <span>{t('shop_app.order_wa')}</span>
                    </a>
                    <button
                      onClick={() => {
                        playHapticClick?.();
                        setQuickViewProduct(null);
                      }}
                      className={`${GHOST_BTN} py-2.5`}
                    >
                      {t('shop_app.close_modal')}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
};

export default ShopApp;
