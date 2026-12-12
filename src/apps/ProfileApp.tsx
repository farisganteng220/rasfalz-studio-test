import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, MapPin, ArrowUpRight, Check, Copy, Code2, Palette, Compass } from 'lucide-react';
import { AppShell } from '../components/shell/AppShell';
import { TimelineItem } from '../components/TimelineLayout';
import { siteConfig } from '../config/siteConfig';
import { useSidebarStore } from '../store/useSidebarStore';
import { useTranslation } from '../i18n';

const PANEL = 'rounded-[15px] border border-black/[0.08] dark:border-white/[0.08]';
const MUTED = 'text-neutral-500 dark:text-neutral-400';
const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 active:opacity-80 dark:bg-white dark:text-black dark:hover:bg-neutral-200';
const GHOST_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-black/[0.08] px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-black/[0.03] active:opacity-80 dark:border-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.04]';

// Minimal platform vector icons
const GithubIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.67 1.67 0 1 0 0-3.34 1.67 1.67 0 0 0 0 3.34M7.86 18.5V9.92H5.07v8.58h2.79z" />
  </svg>
);

const InstagramIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const getSocialIcon = (label?: string): React.FC<{ size?: number; className?: string }> => {
  const norm = String(label || '').toLowerCase();
  if (norm.includes('github')) return GithubIcon;
  if (norm.includes('linkedin')) return LinkedinIcon;
  if (norm.includes('instagram')) return InstagramIcon;
  return Mail;
};

// Safe default fallback profile to protect against stale cache or incomplete config
const DEFAULT_PROFILE = {
  name: 'Rasfalz Studio',
  tagline: 'Creative Developer & Interaction Designer',
  manifesto: 'Menciptakan produk digital kelas atas melalui perpaduan estetika minimalis, tipografi presisi, dan arsitektur kode modern.',
  location: 'Jakarta, Indonesia',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  status: {
    available: true,
    text: 'Available for Selected Projects',
  },
  capabilities: [
    'Creative Direction',
    'UI/UX & Interaction Design',
    'Frontend Architecture',
    'Brand Identity Systems',
  ],
  tools: ['Figma', 'React', 'TypeScript', 'Tailwind CSS', 'Next.js'],
  education: [
    { id: 'sd', level: 'Sekolah Dasar (SD)', name: 'SD Negeri 01 Jakarta', period: '2008 — 2014' },
    { id: 'smp', level: 'Sekolah Menengah Pertama (SMP)', name: 'SMP Negeri 115 Jakarta', period: '2014 — 2017' },
    { id: 'smk', level: 'Sekolah Menengah Kejuruan (SMK)', name: 'SMK Negeri 26 Jakarta', major: 'Rekayasa Perangkat Lunak', period: '2017 — 2020' },
    { id: 'kampus', level: 'Kampus / Universitas', name: 'Universitas Indonesia', major: 'Computer Science', period: '2020 — Sekarang', current: true },
  ],
  socials: [
    { label: 'Email', url: 'mailto:hello@rasfalz.studio', value: 'hello@rasfalz.studio' },
    { label: 'GitHub', url: 'https://github.com/rasfalz', value: 'github.com/rasfalz' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/rasfalz', value: 'linkedin.com/in/rasfalz' },
    { label: 'Instagram', url: 'https://instagram.com/rasfalz.studio', value: '@rasfalz' },
  ],
};

const ProfileHeader: React.FC<{
  eyebrow: string;
  title: string;
  meta?: React.ReactNode;
}> = ({ eyebrow, title, meta }) => (
  <header className="space-y-4 border-b border-black/[0.08] pb-5 dark:border-white/[0.08]">
    <div className={`flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
      <span className="flex min-w-0 items-center gap-2">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8212B]" />
        <span className="truncate">{eyebrow}</span>
      </span>
      {meta ? <span className="shrink-0">{meta}</span> : null}
    </div>
    <h1 className="font-sans text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl dark:text-[#EDEDED]">
      {title}
    </h1>
  </header>
);

const PageNav: React.FC<{ prev?: { label: string; onClick: () => void }; next?: { label: string; onClick: () => void } }> = ({
  prev,
  next,
}) => (
  <div className="flex items-center justify-between gap-3 pt-1">
    {prev ? (
      <button
        type="button"
        onClick={prev.onClick}
        className={`font-mono text-[11px] transition-colors hover:text-neutral-900 dark:hover:text-white ${MUTED}`}
      >
        {prev.label}
      </button>
    ) : (
      <span />
    )}
    {next ? (
      <button
        type="button"
        onClick={next.onClick}
        className="font-mono text-[11px] text-neutral-900 transition-opacity hover:opacity-60 dark:text-white"
      >
        {next.label}
      </button>
    ) : null}
  </div>
);

export const ProfileApp: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { activeContextualItem, setActiveContextual } = useSidebarStore();
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  // Normalisasi data profil
  const rawProfile = (siteConfig as any)?.profile;
  const profile = useMemo(() => {
    if (!rawProfile || typeof rawProfile !== 'object') {
      return DEFAULT_PROFILE;
    }

    const name = rawProfile.name || rawProfile.personal?.name || DEFAULT_PROFILE.name;
    const tagline = rawProfile.tagline || rawProfile.personal?.title || DEFAULT_PROFILE.tagline;
    const manifesto =
      rawProfile.manifesto ||
      rawProfile.philosophy?.quote ||
      rawProfile.personal?.bio ||
      DEFAULT_PROFILE.manifesto;
    const location = rawProfile.location || rawProfile.personal?.location || DEFAULT_PROFILE.location;
    const avatar = rawProfile.avatar || rawProfile.personal?.avatar || DEFAULT_PROFILE.avatar;

    const status = {
      available: rawProfile.status?.available ?? true,
      text: rawProfile.status?.text || rawProfile.status?.statusText || DEFAULT_PROFILE.status.text,
    };

    const capabilities: string[] =
      Array.isArray(rawProfile.capabilities) && rawProfile.capabilities.length > 0
        ? rawProfile.capabilities
        : Array.isArray(rawProfile.skills) && rawProfile.skills.length > 0
        ? rawProfile.skills.map((s: any) => (typeof s === 'string' ? s : s.name || s.title || String(s)))
        : DEFAULT_PROFILE.capabilities;

    const tools: string[] =
      Array.isArray(rawProfile.tools) && rawProfile.tools.length > 0
        ? rawProfile.tools
        : Array.isArray(rawProfile.toolkit) && rawProfile.toolkit.length > 0
        ? rawProfile.toolkit.map((t: any) => (typeof t === 'string' ? t : t.name || String(t)))
        : DEFAULT_PROFILE.tools;

    const education: TimelineItem[] =
      Array.isArray(rawProfile.education) && rawProfile.education.length > 0
        ? rawProfile.education
        : Array.isArray(rawProfile.educationTimeline) && rawProfile.educationTimeline.length > 0
        ? rawProfile.educationTimeline
        : DEFAULT_PROFILE.education;

    const socials =
      Array.isArray(rawProfile.socials) && rawProfile.socials.length > 0
        ? rawProfile.socials.map((s: any) => ({
            label: s.label || s.platform || 'Link',
            url: s.url || '#',
            value: s.value || s.handle || s.url || '',
          }))
        : DEFAULT_PROFILE.socials;

    return {
      name,
      tagline,
      manifesto,
      location,
      avatar,
      status,
      capabilities,
      tools,
      education,
      socials,
    };
  }, [rawProfile]);

  const localizedEducation: TimelineItem[] = useMemo(() => {
    return profile.education.map((item, idx) => {
      let level = item.level;
      let major = item.major;
      let period = item.period;

      if (item.id === 'sd' || idx === 0) level = t('profile_app.edu_sd');
      else if (item.id === 'smp' || idx === 1) level = t('profile_app.edu_smp');
      else if (item.id === 'smk' || idx === 2) {
        level = t('profile_app.edu_smk');
        major = t('profile_app.edu_major_smk');
      } else if (item.id === 'kampus' || idx === 3) {
        level = t('profile_app.edu_univ');
        major = t('profile_app.edu_major_univ');
      }

      if (period && period.includes('Sekarang')) {
        period = period.replace('Sekarang', t('profile_app.edu_present'));
      } else if (period && period.includes('Present')) {
        period = period.replace('Present', t('profile_app.edu_present'));
      }

      return {
        ...item,
        level,
        major,
        period,
      };
    });
  }, [profile.education, t]);

  // Tentukan halaman aktif dari sidebar store atau URL hash (Default: 'identity')
  const activePage = useMemo(() => {
    const raw = activeContextualItem['profile'] || '';
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'capabilities' || hash === 'skills' || raw === 'profile-capabilities' || raw === 'profile-skills') {
      return 'capabilities';
    }
    if (hash === 'education' || raw === 'profile-education') {
      return 'education';
    }
    if (hash === 'channels' || hash === 'contact' || raw === 'profile-channels' || raw === 'profile-contact') {
      return 'channels';
    }
    // Default: 'identity'
    return 'identity';
  }, [activeContextualItem, location.hash]);

  const switchPage = (sidebarId: string, hash: string) => {
    setActiveContextual('profile', sidebarId);
    navigate(`${location.pathname}#${hash}`, { replace: true });
  };

  const handleCopy = (text: string) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedValue(text);
    setTimeout(() => setCopiedValue(null), 2000);
  };

  const capabilityDescriptions: Record<string, string> = {
    'Creative Direction': t('profile_app.cap_creative_dir'),
    'UI/UX & Interaction Design': t('profile_app.cap_uiux'),
    'Frontend Architecture': t('profile_app.cap_frontend'),
    'Brand Identity Systems': t('profile_app.cap_brand'),
  };

  const principles = [
    { icon: Palette, title: t('profile_app.principle_01_title'), desc: t('profile_app.principle_01_desc') },
    { icon: Compass, title: t('profile_app.principle_02_title'), desc: t('profile_app.principle_02_desc') },
    { icon: Code2, title: t('profile_app.principle_03_title'), desc: t('profile_app.principle_03_desc') },
  ];

  return (
    <AppShell appId="profile">
      <div className="flex min-h-full w-full flex-1 flex-col overflow-y-auto bg-transparent text-neutral-900 select-text dark:text-[#EDEDED]">
        <main className="mx-auto w-full max-w-2xl space-y-5 p-4 pb-20 sm:p-6">
          {/* ============================================================ */}
          {/* IDENTITY & MANIFESTO                                          */}
          {/* ============================================================ */}
          {activePage === 'identity' && (
            <div className="animate-fadeIn space-y-5">
              <ProfileHeader
                eyebrow={t('profile_app.pilar_01_label')}
                title={t('profile_app.pilar_01_title')}
                meta={
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        profile.status.available ? 'bg-emerald-500' : 'bg-neutral-400'
                      }`}
                    />
                    {profile.status.available ? t('profile_app.status_available') : profile.status.text}
                  </span>
                }
              />

              <section className={`p-4 sm:p-5 ${PANEL}`}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-[15px] border border-black/[0.08] bg-neutral-100 dark:border-white/[0.08] dark:bg-[#161618]">
                    <img src={profile.avatar} alt={profile.name} className="h-full w-full object-cover" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="space-y-1">
                      <h2 className="font-sans text-lg font-semibold tracking-tight text-neutral-900 dark:text-[#EDEDED]">
                        {profile.name}
                      </h2>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E8212B]">
                        {t('profile_app.tagline')}
                      </p>
                    </div>

                    <div className={`flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase ${MUTED}`}>
                      <MapPin size={11} strokeWidth={1.75} />
                      <span>{profile.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>UTC+7</span>
                    </div>

                    <p className={`font-sans text-sm leading-relaxed ${MUTED}`}>{t('profile_app.studio_bio')}</p>
                  </div>
                </div>
              </section>

              <section className={`border-l-2 border-l-[#E8212B] p-4 sm:p-5 ${PANEL}`}>
                <span className={`block font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                  {t('profile_app.studio_manifesto_label')}
                </span>
                <p className="mt-2 font-sans text-sm leading-relaxed text-neutral-900 sm:text-base dark:text-[#EDEDED]">
                  “{t('profile_app.manifesto')}”
                </p>
              </section>

              <section className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                <div className={`px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                  {t('profile_app.core_principles_title')}
                </div>
                {principles.map((principle, idx) => {
                  const Icon = principle.icon;
                  return (
                    <div key={idx} className="flex items-start gap-3 p-4">
                      <Icon size={14} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${MUTED}`} />
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                          {principle.title}
                        </h3>
                        <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>{principle.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </section>

              <div className="flex flex-wrap gap-2">
                <a href="mailto:hello@rasfalz.studio" className={PRIMARY_BTN}>
                  <span>{t('profile_app.connect_email')}</span>
                  <ArrowUpRight size={12} strokeWidth={1.75} />
                </a>
                <button
                  type="button"
                  onClick={() => switchPage('profile-capabilities', 'capabilities')}
                  className={GHOST_BTN}
                >
                  {t('profile_app.open_capabilities')}
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* CAPABILITIES                                                  */}
          {/* ============================================================ */}
          {activePage === 'capabilities' && (
            <div className="animate-fadeIn space-y-5">
              <ProfileHeader
                eyebrow={t('profile_app.pilar_02_label')}
                title={t('profile_app.pilar_02_title')}
                meta={t('profile_app.verified_disciplines', { count: profile.capabilities.length })}
              />

              <section className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                {profile.capabilities.map((cap, idx) => (
                  <div key={cap} className="space-y-1.5 p-4 sm:p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="min-w-0 truncate font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                        {cap}
                      </h2>
                      <span className={`shrink-0 font-mono text-[10px] ${MUTED}`}>0{idx + 1}</span>
                    </div>
                    <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>
                      {capabilityDescriptions[cap] || t('profile_app.cap_frontend')}
                    </p>
                  </div>
                ))}
              </section>

              <section className={`space-y-3 p-4 sm:p-5 ${PANEL}`}>
                <div className="space-y-1">
                  <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                    {t('profile_app.curated_toolkit_title')}
                  </h2>
                  <p className={`font-sans text-xs leading-relaxed ${MUTED}`}>
                    {t('profile_app.curated_toolkit_desc')}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-[10px] border border-black/[0.08] px-2.5 py-1 font-mono text-[10px] text-neutral-700 dark:border-white/[0.08] dark:text-neutral-300"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </section>

              <PageNav
                prev={{ label: t('profile_app.nav_prev_identity'), onClick: () => switchPage('profile-identity', 'identity') }}
                next={{ label: t('profile_app.nav_next_education'), onClick: () => switchPage('profile-education', 'education') }}
              />
            </div>
          )}

          {/* ============================================================ */}
          {/* EDUCATION                                                     */}
          {/* ============================================================ */}
          {activePage === 'education' && (
            <div className="animate-fadeIn space-y-5">
              <ProfileHeader
                eyebrow={t('profile_app.pilar_03_label')}
                title={t('profile_app.pilar_03_title')}
                meta={t('profile_app.edu_route')}
              />

              <section className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                {localizedEducation.map((item: TimelineItem, idx: number) => {
                  const isCurrent = Boolean(item.current ?? idx === localizedEducation.length - 1);
                  return (
                    <div
                      key={item.id || idx}
                      className="flex flex-col gap-1.5 p-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-mono text-[10px] text-[#E8212B]">0{idx + 1}</span>
                          <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                            {item.level || item.title}
                          </h2>
                          {isCurrent && (
                            <span className="font-mono text-[9px] text-[#E8212B] uppercase">
                              {t('profile_app.status_active')}
                            </span>
                          )}
                        </div>
                        <p className={`font-sans text-xs ${MUTED}`}>{item.name || item.subtitle}</p>
                        {item.major && (
                          <p className={`font-mono text-[10px] ${MUTED}`}>
                            {t('profile_app.major_label', { major: item.major })}
                          </p>
                        )}
                      </div>

                      <span className={`shrink-0 font-mono text-[10px] uppercase sm:text-right ${MUTED}`}>
                        {item.period || item.date}
                      </span>
                    </div>
                  );
                })}
              </section>

              <PageNav
                prev={{ label: t('profile_app.nav_prev_capabilities'), onClick: () => switchPage('profile-capabilities', 'capabilities') }}
                next={{ label: t('profile_app.nav_next_channels'), onClick: () => switchPage('profile-channels', 'channels') }}
              />
            </div>
          )}

          {/* ============================================================ */}
          {/* DIRECT CHANNELS                                               */}
          {/* ============================================================ */}
          {activePage === 'channels' && (
            <div className="animate-fadeIn space-y-5">
              <ProfileHeader
                eyebrow={t('profile_app.pilar_04_label')}
                title={t('profile_app.pilar_04_title')}
                meta={t('profile_app.verified_hubs')}
              />

              <section className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                {profile.socials.map((social: { label: string; url: string; value: string }) => {
                  const Icon = getSocialIcon(social.label);
                  const isCopied = copiedValue === social.value;

                  return (
                    <div key={social.label} className="flex items-center gap-3 p-3.5 sm:p-4">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-black/[0.08] dark:border-white/[0.08] ${MUTED}`}
                      >
                        <Icon size={14} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h2 className="truncate font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                          {social.label}
                        </h2>
                        <p className={`truncate font-mono text-[10px] ${MUTED}`}>{social.value}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-[10px] bg-neutral-900 px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                        >
                          <span>{t('profile_app.open_link')}</span>
                          <ArrowUpRight size={11} strokeWidth={1.75} />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(social.value)}
                          className="flex h-7 w-7 items-center justify-center rounded-[10px] border border-black/[0.08] text-neutral-500 transition-colors hover:bg-black/[0.03] hover:text-neutral-900 dark:border-white/[0.08] dark:text-neutral-400 dark:hover:bg-white/[0.04] dark:hover:text-white"
                          title={isCopied ? t('profile_app.email_copied') : t('profile_app.copy_clipboard')}
                          aria-label={isCopied ? t('profile_app.email_copied') : t('profile_app.copy_clipboard')}
                        >
                          {isCopied ? (
                            <Check size={12} strokeWidth={2} className="text-emerald-500" />
                          ) : (
                            <Copy size={12} strokeWidth={1.75} />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </section>

              <section className={`flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5 ${PANEL}`}>
                <div className="min-w-0 space-y-1">
                  <span className={`block font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                    {t('profile_app.project_inquiries_label')}
                  </span>
                  <h2 className="font-sans text-sm font-medium text-neutral-900 dark:text-[#EDEDED]">
                    {t('profile_app.start_collaboration')}
                  </h2>
                  <p className={`max-w-md font-sans text-xs leading-relaxed ${MUTED}`}>
                    {t('profile_app.collab_desc')}
                  </p>
                </div>

                <a href="mailto:hello@rasfalz.studio" className={`${PRIMARY_BTN} shrink-0`}>
                  <span>{t('profile_app.send_email')}</span>
                  <ArrowUpRight size={12} strokeWidth={1.75} />
                </a>
              </section>

              <PageNav
                prev={{ label: t('profile_app.nav_prev_education'), onClick: () => switchPage('profile-education', 'education') }}
              />
            </div>
          )}
        </main>
      </div>
    </AppShell>
  );
};

export default ProfileApp;
