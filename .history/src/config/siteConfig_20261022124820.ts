0000000000000000000000000000000000000000000000000000/**
 * RASFALZ STUDIO - CENTRAL SITE CONFIGURATION
 * Single source of truth (SSOT) untuk seluruh konten data website & aplikasi OS.
 */

export interface EducationItem {
  id: string;
  level: string;
  name: string;
  major?: string;
  period: string;
  current?: boolean;
}

export interface EducationTimelineItem extends Partial<EducationItem> {
  date?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  badge?: string;
}

export interface ProfileSocial {
  label: string;
  url: string;
  value: string;
}

export interface ProfileConfig {
  name: string;
  tagline: string;
  manifesto: string;
  location: string;
  avatar: string;
  status: {
    available: boolean;
    text: string;
  };
  capabilities: string[];
  tools: string[];
  education: EducationItem[];
  socials: ProfileSocial[];
}

export interface SkillItem {
  name: string;
  tag: string;
  desc: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  desc: string;
}

export interface TeamMember {
  name: string;
  role: string;
  avatar: string;
  links: string;
}

export interface CommunityLink {
  id: string;
  platform: 'whatsapp' | 'telegram';
  type: 'group' | 'channel';
  badge: string;
  title: string;
  description: string;
  url: string;
  actionText: string;
}

export interface SocialComment {
  id: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
}

export interface SocialPost {
  id: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  content: string;
  media?: string;
  category?: 'all' | 'media' | 'notes';
  timestamp: string; // Misal: "2h" atau "Oct 21"
  likes: number;
  commentsCount: number;
  comments?: SocialComment[];
}

export interface SocialProfile {
  platform: string;
  url: string;
  handle: string;
  icon?: string;
}

export interface SocialConfig {
  title: string;
  subtitle: string;
  profiles: SocialProfile[];
  posts: SocialPost[];
}

export interface SocialAccount {
  id: string;
  platform: string;
  handle: string;
  description: string;
  url: string;
  iconName: string; // Misal: "Instagram", "Github", "Twitter", "Youtube", "Linkedin"
  accentGlow?: string; // Class Tailwind untuk glow hover (misal: "hover:border-pink-500/30")
}

export interface SocialLinksConfig {
  title: string;
  subtitle: string;
  accounts: SocialAccount[];
}

export interface SocialAccountItem {
  id: string;
  platform: string;
  handle: string;
  followers: string;
  url: string;
  avatar: string;
  badge: string;
}

export interface DonationTier {
  name: string;
  description: string;
  suggestedAmount?: string;
  badge?: string;
}

export interface DonationPlatform {
  id: string;
  name: string;
  handle: string;
  url: string;
  description: string;
  badge: string;
  color?: string;
}

export interface DonationBacker {
  id: string;
  name: string;
  tier: string;
  since: string;
  note?: string;
}

export interface DonationConfig {
  title: string;
  subtitle: string;
  qrisImage: string;
  bankAccount: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    qrisNmid?: string;
  };
  internationalUrl: string;
  tiers?: DonationTier[];
  platforms: DonationPlatform[];
  backers?: DonationBacker[];
}

export interface VisualIdentityColor {
  name: string;
  hex: string;
  role: string;
}

export interface VisualIdentityConfig {
  title: string;
  description: string;
  logo: {
    markSvg: string;
    fullSvg: string;
    pngLight: string;
    pngDark: string;
    zipBundle: string;
  };
  colors: VisualIdentityColor[];
  typography: {
    primaryFont: string;
    displaySample: string;
    headingSample: string;
    bodySample: string;
  };
  guidelines: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  coverImage: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface PortfolioConfig {
  title: string;
  subtitle: string;
  projects: ProjectItem[];
}

export interface ShopProduct {
  id: string;
  name: string;
  category: string; // Misal: "Digital Assets", "UI Kits", "Merchandise"
  price: string;    // Misal: "Rp 450.000" atau "$29"
  coverImage: string;
  description?: string;
  featured?: boolean;
}

export interface ShopConfig {
  title: string;
  subtitle: string;
  categories: string[];
  products: ShopProduct[];
}

export interface WallpaperItem {
  id: string;
  name: string;
  url: string;
  thumbnail: string;
  description?: string;
}

export interface SiteConfiguration {
  site: {
    name: string;
    shortName: string;
    author: string;
    role: string;
    location: string;
    url: string;
    email: string;
    whatsapp: string;
    whatsappUrl: string;
    status: {
      label: string;
      isAvailable: boolean;
      subtext: string;
    };
    meta: {
      title: string;
      description: string;
      keywords: string[];
    };
  };
  profile: ProfileConfig;
  socialLinks: SocialLinksConfig;
  social: SocialConfig;
  socials: SocialAccountItem[];
  community: CommunityLink[];
  donation: DonationConfig;
  visualIdentity: VisualIdentityConfig;
  portfolio: PortfolioConfig;
  projects: any[];
  shop: ShopConfig;
  apps: any[];
  system: any;
  wallpapers: WallpaperItem[];
}

export const siteConfig: SiteConfiguration = {
  // 1. BRAND & IDENTITY
  site: {
    name: 'Rasfalz Studio',
    shortName: 'RS',
    author: 'Miqdad Badjuber',
    role: 'Principal Creative Technologist & UI/UX Architect',
    location: 'Jakarta / Bandung, Indonesia',
    url: 'https://rasfalz.studio',
    email: 'hello@rasfalz.studio',
    whatsapp: '+6281234567890',
    whatsappUrl: 'https://wa.me/6281234567890',
    status: {
      label: 'AVAILABLE // Q4',
      isAvailable: true,
      subtext: 'Open for spatial OS & design system commissions',
    },
    meta: {
      title: 'Rasfalz Studio | Interactive Desktop OS & Spatial Web Portfolio',
      description:
        'Merancang pengalaman digital interaktif di persimpangan estetika industri Nothing OS, rekayasa token desain modular, dan simulasi fisika spring web modern.',
      keywords: [
        'Creative Technologist',
        'UI/UX Architect',
        'Nothing OS Design',
        'React 19',
        'Design Systems',
        'Spatial Web',
      ],
    },
  },

  // 2. PROFILE & ABOUT APP DATA
  profile: {
    name: 'Rasfalz Studio',
    tagline: 'Creative Developer & Interaction Designer',
    manifesto:
      'Menciptakan produk digital kelas atas melalui perpaduan estetika minimalis, tipografi presisi, dan arsitektur kode modern.',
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
  },

  // 3. OFFICIAL SOCIAL CHANNELS & DIRECTORY
  socialLinks: {
    title: 'Official Social Channels',
    subtitle: 'Koneksi resmi untuk mengikuti pembaruan karya, proses kreatif, dan repositori kode.',
    accounts: [
      {
        id: 'instagram',
        platform: 'Instagram',
        handle: '@rasfalz.studio',
        description: 'Eksplorasi visual, cuplikan antarmuka, dan behind-the-scenes.',
        url: 'https://instagram.com/rasfalz.studio',
        iconName: 'Instagram',
        accentGlow: 'hover:border-pink-500/30 group-hover:border-pink-500/40',
      },
      {
        id: 'github',
        platform: 'GitHub',
        handle: 'github.com/rasfalz',
        description: 'Repositori open-source, pustaka komponen, dan arsitektur kode.',
        url: 'https://github.com/rasfalz',
        iconName: 'Github',
        accentGlow: 'hover:border-white/30 group-hover:border-white/40',
      },
      {
        id: 'twitter',
        platform: 'X / Twitter',
        handle: '@rasfalz',
        description: 'Catatan harian, diskusi desain, dan pembaruan seputar web tech.',
        url: 'https://x.com/rasfalz',
        iconName: 'Twitter',
        accentGlow: 'hover:border-sky-500/30 group-hover:border-sky-500/40',
      },
      {
        id: 'youtube',
        platform: 'YouTube',
        handle: '@RasfalzStudio',
        description: 'Dokumentasi rilis proyek, studi kasus, dan audio-visual breakdown.',
        url: 'https://youtube.com/@RasfalzStudio',
        iconName: 'Youtube',
        accentGlow: 'hover:border-red-500/30 group-hover:border-red-500/40',
      },
      {
        id: 'linkedin',
        platform: 'LinkedIn',
        handle: 'Miqdad Badjuber',
        description: 'Jaringan profesional, keterlibatan industri, dan konsultasi arsitektur sistem.',
        url: 'https://linkedin.com/in/rasfalz',
        iconName: 'Linkedin',
        accentGlow: 'hover:border-blue-500/30 group-hover:border-blue-500/40',
      },
    ] as SocialAccount[],
  },

  // 3.1 SOCIAL MEDIA & CURATED CRAFT FEEDS
  social: {
    title: 'Dispatches & Conversations',
    subtitle: 'Arsip pemikiran desain, rekayasa interaksi, dan pertukaran gagasan tanpa manipulasi metrik.',
    profiles: [
      {
        platform: 'GitHub',
        handle: '@rasfalz',
        url: 'https://github.com/rasfalz',
        icon: 'github',
      },
      {
        platform: 'Instagram',
        handle: '@rasfalz.studio',
        url: 'https://instagram.com/rasfalz.studio',
        icon: 'instagram',
      },
      {
        platform: 'LinkedIn',
        handle: 'Miqdad Badjuber',
        url: 'https://linkedin.com/in/rasfalz',
        icon: 'linkedin',
      },
      {
        platform: 'Behance',
        handle: 'Rasfalz Studio',
        url: 'https://behance.net/rasfalz',
        icon: 'behance',
      },
      {
        platform: 'YouTube',
        handle: '@RasfalzAudioLab',
        url: 'https://youtube.com',
        icon: 'youtube',
      },
    ],
    posts: [
      {
        id: 'post-1',
        author: {
          name: 'Rasfalz Studio',
          handle: '@rasfalz',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
        },
        content:
          'Desain antarmuka terbaik sering kali bukan yang paling banyak bersuara, melainkan yang memberi ruang bernapas bagi kontennya. Menghapus kebisingan vanity metrics membuat kita kembali fokus pada percakapan dan keahlian sejati.',
        category: 'notes',
        timestamp: '2h',
        likes: 42,
        commentsCount: 2,
        comments: [
          {
            id: 'comm-1',
            author: {
              name: 'Devon K. Wright',
              handle: '@devonwright',
              avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
            },
            content: 'Tipografi presisi dan ritme vertikal ini benar-benar menenangkan pikiran.',
            timestamp: '1h',
          },
          {
            id: 'comm-2',
            author: {
              name: 'Sora Tanaka',
              handle: '@soratanaka',
              avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
            },
            content: 'Kembali ke esensi web awal tanpa algoritma adiktif. Suka sekali pendekatan ini.',
            timestamp: '45m',
          },
        ],
      },
      {
        id: 'post-2',
        author: {
          name: 'Rasfalz Studio',
          handle: '@rasfalz',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
        },
        content:
          'Eksplorasi prototipe interaksi spatial dock dan gesture fisika spring web. Menemukan keseimbangan antara ketegasan grid Nothing OS dan kelenturan spring damping modern.',
        media: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
        category: 'media',
        timestamp: '5h',
        likes: 88,
        commentsCount: 1,
        comments: [
          {
            id: 'comm-3',
            author: {
              name: 'Elena Rostova',
              handle: '@elenarostova',
              avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
            },
            content: 'Transisi rendering framerate-nya sangat fluid saat dicoba di desktop.',
            timestamp: '3h',
          },
        ],
      },
      {
        id: 'post-3',
        author: {
          name: 'Rasfalz Studio',
          handle: '@rasfalz',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
        },
        content:
          'Arsip visual: Studio desk setup & prototyping station. Perangkat keras monokromatik, audio analog, dan layar referensi tipografi bebas pantulan cahaya.',
        media: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1200&q=80',
        category: 'media',
        timestamp: '1d',
        likes: 114,
        commentsCount: 1,
        comments: [
          {
            id: 'comm-4',
            author: {
              name: 'Arka Pratama',
              handle: '@arkapratama',
              avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
            },
            content: 'Desk setup idaman. Estetika industrial monokrom yang konsisten.',
            timestamp: '18h',
          },
        ],
      },
      {
        id: 'post-4',
        author: {
          name: 'Rasfalz Studio',
          handle: '@rasfalz',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
        },
        content:
          'Tiga aturan kurasi antarmuka di Rasfalz Studio:\n1. Jika sebuah elemen tidak membantu pengguna berpikir atau merasa lebih tenang, hapus.\n2. Jadikan tipografi sebagai struktur visual utama, bukan sekadar pelengkap gambar.\n3. Bangun interaksi yang menghargai perhatian manusia.',
        category: 'notes',
        timestamp: '2d',
        likes: 96,
        commentsCount: 1,
        comments: [
          {
            id: 'comm-5',
            author: {
              name: 'Dimas Wicaksono',
              handle: '@dimaswicaksono',
              avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80',
            },
            content: 'Aturan nomor 1 adalah obat penawar untuk semua web modern yang penuh popup dan banner.',
            timestamp: '1d',
          },
        ],
      },
    ],
  },

  socials: [
    {
      id: 'github',
      platform: 'GitHub',
      handle: '@rasfalz',
      followers: '2.4K Stars & Followers',
      url: 'https://github.com/rasfalz',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
      badge: 'Code & Open Source',
    },
    {
      id: 'instagram',
      platform: 'Instagram',
      handle: '@rasfalz.studio',
      followers: '14.8K Community',
      url: 'https://instagram.com/rasfalz.studio',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      badge: 'Visual Design & Life',
    },
    {
      id: 'linkedin',
      platform: 'LinkedIn',
      handle: 'Miqdad Badjuber',
      followers: '5.2K Connections',
      url: 'https://linkedin.com/in/rasfalz',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      badge: 'Professional & Career',
    },
    {
      id: 'behance',
      platform: 'Behance',
      handle: 'Rasfalz Studio',
      followers: '8.9K Appreciations',
      url: 'https://behance.net/rasfalz',
      avatar: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=200&q=80',
      badge: 'Case Studies & Brand',
    },
    {
      id: 'youtube',
      platform: 'YouTube',
      handle: '@RasfalzAudioLab',
      followers: '3.1K Subscribers',
      url: 'https://youtube.com',
      avatar: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=200&q=80',
      badge: 'Soundtracks & Coding',
    },
  ],

  // 3.5 OFFICIAL COMMUNITY PORTALS (WHATSAPP & TELEGRAM)
  community: [
    {
      id: 'wa-group',
      platform: 'whatsapp',
      type: 'group',
      badge: 'COMMUNITY DISCUSSION',
      title: 'Rasfalz Creative Community',
      description: 'Ruang interaksi santai sesama kreator, diskusi desain, dan networking.',
      url: 'https://chat.whatsapp.com/ID_GRUP_ANDA',
      actionText: 'Gabung Grup WhatsApp →',
    },
    {
      id: 'wa-channel',
      platform: 'whatsapp',
      type: 'channel',
      badge: 'OFFICIAL BROADCAST',
      title: 'Rasfalz Studio Broadcast',
      description: 'Saluran siaran resmi pembaruan rilis proyek & artikel tanpa kebisingan chat.',
      url: 'https://whatsapp.com/channel/ID_SALURAN_ANDA',
      actionText: 'Ikuti Saluran WhatsApp →',
    },
    {
      id: 'tg-group',
      platform: 'telegram',
      type: 'group',
      badge: 'GLOBAL DISCUSSION',
      title: 'Rasfalz Global Discussion',
      description: 'Forum diskusi publik seputar teknologi, web development, dan eksplorasi karya.',
      url: 'https://t.me/ID_GRUP_TELEGRAM',
      actionText: 'Buka Grup Telegram →',
    },
    {
      id: 'tg-channel',
      platform: 'telegram',
      type: 'channel',
      badge: 'OFFICIAL ASSETS & NEWS',
      title: 'Rasfalz Official Assets',
      description: 'Arsip rilis aset desain gratis, template kode, dan pengumuman eksklusif studio.',
      url: 'https://t.me/ID_CHANNEL_TELEGRAM',
      actionText: 'Langganan Kanal Telegram →',
    },
  ] as CommunityLink[],

  // 3.8 STUDIO PATRONAGE & OPEN-SOURCE BACKING
  donation: {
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
    tiers: [
      {
        name: 'Seed Backer',
        description: 'Apresiasi karya & eksperimen digital independen.',
        suggestedAmount: 'Rp 25.000+',
        badge: 'SEED',
      },
      {
        name: 'Studio Supporter',
        description: 'Mendukung rilis template, komponen UI, & aset gratis berkelanjutan.',
        suggestedAmount: 'Rp 100.000+',
        badge: 'SUPPORTER',
      },
      {
        name: 'Creative Patron',
        description: 'Sponsorship riset desain, kolaborasi kreatif, & akses preview rilis.',
        suggestedAmount: 'Rp 250.000+',
        badge: 'PATRON',
      },
    ],
    backers: [
      { id: 'b1', name: 'Aetheria Labs Collective', tier: 'Creative Patron', since: '2026' },
      { id: 'b2', name: 'Devon K. Wright', tier: 'Studio Supporter', since: '2026' },
      { id: 'b3', name: 'Arka Pratama', tier: 'Studio Supporter', since: '2025' },
      { id: 'b4', name: 'Sora Tanaka', tier: 'Seed Backer', since: '2025' },
      { id: 'b5', name: 'Dimas Wicaksono', tier: 'Seed Backer', since: '2025' },
      { id: 'b6', name: 'Elena Rostova', tier: 'Creative Patron', since: '2025' },
    ],
  },

  // 3.9 BRAND ASSETS & VISUAL IDENTITY
  visualIdentity: {
    title: 'Visual Identity & Brand Assets',
    description: 'Pedoman resmi identitas visual, palet warna, tipografi, dan aset logo Rasfalz Studio.',
    logo: {
      markSvg: '/brand/logo-mark.svg',
      fullSvg: '/brand/logo-full.svg',
      pngLight: '/brand/logo-light.png',
      pngDark: '/brand/logo-dark.png',
      zipBundle: '/brand/rasfalz-brand-kit.zip',
    },
    colors: [
      { name: 'Canvas Black', hex: '#0A0A0C', role: 'Primary Background' },
      { name: 'Surface Charcoal', hex: '#161618', role: 'Cards & Modals' },
      { name: 'Pure White', hex: '#EDEDED', role: 'Primary Text & Highlights' },
      { name: 'Muted Zinc', hex: '#737373', role: 'Secondary Typography' },
    ],
    typography: {
      primaryFont: 'Geist Sans / Inter',
      displaySample: 'Crafting timeless digital architecture.',
      headingSample: 'Simplicity is the ultimate sophistication.',
      bodySample: 'Every single detail matters in high-end studio engineering.',
    },
    guidelines: [
      'Pertahankan proporsi rasio aspek logo tanpa distorsi peregangan.',
      'Beri ruang kosong (clear space) yang cukup di sekitar simbol logo.',
    ],
  },

  // 4. PORTFOLIO SHOWCASE
  portfolio: {
    title: 'Selected Works',
    subtitle: 'Koleksi proyek kurasi digital, desain antarmuka, dan eksplorasi kreatif.',
    projects: [
      {
        id: 'aura-sound',
        title: 'Aura Sound Interface',
        category: 'Creative Direction & Web Engineering',
        year: '2026',
        coverImage: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80',
        liveUrl: 'https://aura.rasfalz.studio',
        featured: true,
      },
      {
        id: 'kroma-brand',
        title: 'Kroma Brand Identity',
        category: 'Brand Systems & Digital Design',
        year: '2026',
        coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
        liveUrl: 'https://kroma.rasfalz.studio',
        featured: true,
      },
      {
        id: 'chronos-chronograph',
        title: 'Chronos Chronograph',
        category: 'Motion UI & Spatial Architecture',
        year: '2025',
        coverImage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80',
        liveUrl: 'https://chronos.rasfalz.studio',
      },
      {
        id: 'lumina-portal',
        title: 'Lumina Patient Portal',
        category: 'Web Engineering & Design System',
        year: '2025',
        coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
        liveUrl: 'https://lumina.rasfalz.studio',
      },
      {
        id: 'aetheria-os',
        title: 'Aetheria Design System',
        category: 'Spatial UI & Cross-Platform Architecture',
        year: '2025',
        coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
        liveUrl: 'https://aetheria.rasfalz.studio',
      },
      {
        id: 'vortex-synth',
        title: 'Vortex Procedural Synthesizer',
        category: 'Creative Technology & Web Audio',
        year: '2024',
        coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
        liveUrl: 'https://vortex.rasfalz.studio',
      },
    ] as ProjectItem[],
  },

  projects: [
    {
      id: 'aetheria-os',
      title: 'Aetheria Design System',
      subtitle: 'Expressive operating system tokens and cross-platform UI components',
      category: 'UI/UX Design',
      year: '2026',
      client: 'Rasfalz Open Source Labs',
      coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
      liveUrl: 'https://github.com/rasfalz/aetheria-design-system',
    },
    {
      id: 'lumina-health',
      title: 'Lumina Patient Portal',
      subtitle: 'Accessible clinical data visualizations and daily hydration tracking',
      category: 'Health Tech',
      year: '2025',
      client: 'Lumina Healthcare Tech',
      coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
      liveUrl: 'https://github.com/rasfalz/lumina-portal',
    },
    {
      id: 'chronos-chronograph',
      title: 'Chronos Digital Instrument',
      subtitle: 'High-frequency chronograph watchface simulation using React canvas',
      category: 'Motion UI',
      year: '2025',
      client: 'Horology Interactive',
      coverImage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
      liveUrl: 'https://github.com/rasfalz/chronos',
    },
    {
      id: 'vortex-synth',
      title: 'Vortex Procedural Synthesizer',
      subtitle: 'Web Audio API modular synthesizer with oscilloscope visualization',
      category: 'Creative Tech',
      year: '2024',
      client: 'Modular Audio Studio',
      coverImage: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80',
      liveUrl: 'https://github.com/rasfalz/vortex-synth',
    },
  ],

  // 5. SHOP & COMMERCE
  shop: {
    title: 'Curated Studio Shop',
    subtitle: 'Koleksi aset digital resmi, kit antarmuka, dan merchandise eksklusif Rasfalz Studio.',
    categories: ['All', 'Digital Assets', 'UI Kits', 'Merchandise'],
    products: [
      {
        id: 'prod-1',
        name: 'Aura UI Component Kit',
        category: 'UI Kits',
        price: 'Rp 450.000',
        coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
        description: 'Komponen React, TypeScript, dan Tailwind CSS siap pakai dengan standar Nothing OS.',
        featured: true,
      },
      {
        id: 'prod-2',
        name: 'Kroma Sound Presets V2',
        category: 'Digital Assets',
        price: 'Rp 250.000',
        coverImage: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80',
        description: '120 sample WAV sinematik untuk audio design dan sound staging interaktif.',
        featured: true,
      },
      {
        id: 'prod-3',
        name: 'Aetheria Design Tokens v2',
        category: 'Digital Assets',
        price: 'Rp 320.000',
        coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
        description: 'Unified JSON token architecture compatible with Tailwind CSS v4, Style Dictionary, dan Figma Variables.',
        featured: false,
      },
      {
        id: 'prod-4',
        name: 'Nothing OS Dot-Matrix Icons',
        category: 'Digital Assets',
        price: 'Rp 189.000',
        coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        description: '320+ high-DPI vector icons handcrafted on 24x24 dot grid with pure geometric alignment.',
        featured: false,
      },
      {
        id: 'prod-5',
        name: 'Monochrome Deskmat Edition',
        category: 'Merchandise',
        price: 'Rp 350.000',
        coverImage: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
        description: 'Heavyweight micro-weave cloth deskmat (900x400mm) dengan anti-slip rubber base dan stitched edge.',
        featured: false,
      },
      {
        id: 'prod-6',
        name: 'Kyoto Dawn Archival Print',
        category: 'Merchandise',
        price: 'Rp 420.000',
        coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
        description: 'Museum grade giclée print pada kertas Hahnemühle 308gsm, bertanda tangan dan bernomor seri.',
        featured: false,
      },
    ] as ShopProduct[],
  },

  // 6. OS APPS & NAVIGATION DEFINITIONS
  apps: [
    { id: 'profile', name: 'Profile / About', route: '/profile', icon: 'User', color: '#C9B8FF' },
    { id: 'portfolio', name: 'Portfolio Showcase', route: '/portfolio', icon: 'Briefcase', color: '#FBBF24' },
    { id: 'social', name: 'Social Media', route: '/social', icon: 'MessageCircle', color: '#38BDF8' },
    { id: 'camera', name: 'Camera & Gallery', route: '/camera', icon: 'Camera', color: '#F472B6' },
    { id: 'identity', name: 'Visual Identity', route: '/identity', icon: 'Palette', color: '#2DD4BF' },
    { id: 'music', name: 'Music Player', route: '/music', icon: 'Music', color: '#4ADE80' },
    { id: 'news', name: 'News & Journal', route: '/news', icon: 'Newspaper', color: '#FB923C' },
    { id: 'shop', name: 'Shop & Orders', route: '/shop', icon: 'ShoppingBag', color: '#E879F9' },
    { id: 'community', name: 'Community Hub', route: '/community', icon: 'Users', color: '#60A5FA' },
    { id: 'donation', name: 'Donation & Support', route: '/donation', icon: 'HeartHandshake', color: '#F87171' },
    { id: 'accessibility', name: 'Accessibility & Settings', route: '/accessibility', icon: 'Sliders', color: '#A78BFA' },
  ],

  // 7. SYSTEM DEFAULTS
  system: {
    defaultTheme: 'dark',
    accentColor: '#E8212B', // Nothing Red
    surfaceColor: '#161718',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    fontFamily: {
      mono: 'Space Mono, monospace',
      sans: 'Inter, sans-serif',
      dot: 'NDOT, monospace',
    },
  },

  // 8. STUDIO WALLPAPER REGISTRY
  wallpapers: [
    {
      id: 'void',
      name: 'Void Black',
      url: '/wallpapers/void.jpg',
      thumbnail: '/wallpapers/thumb-void.jpg',
      description: 'Deep OLED true black with subtle matte texture.',
    },
    {
      id: 'charcoal',
      name: 'Studio Charcoal',
      url: '/wallpapers/charcoal.jpg',
      thumbnail: '/wallpapers/thumb-charcoal.jpg',
      description: 'Tactile architectural studio grey with soft depth.',
    },
    {
      id: 'aurora',
      name: 'Aurora Mesh',
      url: '/wallpapers/aurora.jpg',
      thumbnail: '/wallpapers/thumb-aurora.jpg',
      description: 'Atmospheric multi-spectrum ambient luminous glow.',
    },
    {
      id: 'grain',
      name: 'Minimal Grain',
      url: '/wallpapers/grain.jpg',
      thumbnail: '/wallpapers/thumb-grain.jpg',
      description: 'High-contrast tactile film grain and subtle vignette.',
    },
    {
      id: 'obsidian',
      name: 'Dark Obsidian',
      url: '/wallpapers/obsidian.jpg',
      thumbnail: '/wallpapers/thumb-obsidian.jpg',
      description: 'Topographic precision lines on dark crystal obsidian.',
    },
  ] as WallpaperItem[],
};

export default siteConfig;
