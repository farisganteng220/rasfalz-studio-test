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
  description?: string;
  category: string;
  year: string;
  coverImage: string;
  videoUrl?: string;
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
  videoUrl?: string;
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

export interface GalleryItem {
  id: string;
  title: string;
  category?: string;
  imageUrl: string;
  year?: string;
}

export interface AppDefinition {
  id: string;
  name: string;
  iconName: string;
  gradient?: string;
  description?: string;
  category?: string;
  route?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  summary?: string;
  category: "STUDIO" | "DESIGN" | "SYSTEM" | "AUDIO" | "PENGUMUMAN" | "PROMOSI";
  date: string;
  timestamp?: string;
  readTime: string;
  coverImage?: string;
  bentoType: "hero-2x2" | "square-1x1" | "vertical-log" | "wide-2x1";
  tileType?: string;
  isFresh?: boolean;
  content: string; // Markdown / paragraphs
}

export const studioArticles: NewsArticle[] = [
  {
    id: "art-01",
    title: "Radical Minimalism: Why We Stripped the Noise in Redesign V2.0",
    excerpt: "Sebuah retrospeksi mengapa kami membuang gradasi neon, 10-icon dock, dan efek gimmick demi estetika monokromatik yang abadi.",
    category: "STUDIO",
    date: "22 OKT 2026",
    readTime: "4 MIN READ",
    coverImage: "/images/news/minimalism-manifesto.webp",
    bentoType: "hero-2x2",
    isFresh: true,
    content: "Di era di mana antarmuka digital dipenuhi oleh gradasi neon yang menyilaukan dan notifikasi tanpa henti, Rasfalz Studio memilih jalur sebaliknya: kesunyian visual. Redesain V2.0 bukan sekadar pergantian warna kulit, melainkan penataan ulang filosofi desain kami.\n\nKami mengeliminasi elemen-elemen dekoratif yang tidak memiliki peran fungsional nyata. Memangkas dock dari 12 ikon menjadi 4 pilar esensial, mematikan efek bayangan berlebihan, dan mengganti palet pelangi dengan kontras hitam OLED (#000000) dan abu-abu arang (#111111).\n\nHasilnya adalah antarmuka yang tenang, berbobot, dan mengembalikan fokus kepada karya serta pengalaman pengguna itu sendiri."
  },
  {
    id: "art-02",
    title: "The Death of Neon: Embracing True Black & Tactile Surfaces",
    excerpt: "Eksplorasi kontras tinggi dan tipografi dot-matrix Nothing OS pada antarmuka web modern.",
    category: "DESIGN",
    date: "18 OKT 2026",
    readTime: "3 MIN READ",
    coverImage: "/images/news/monochrome-study.webp",
    bentoType: "square-1x1",
    content: "Warna hitam murni (#000000) pada panel OLED bukan sekadar pilihan estetika, melainkan ruang bernapas bagi konten.\n\nDengan memadukan kontras gelap mutlak dan aksen Nothing Red (#D71920) yang hemat, setiap elemen interaktif memiliki bobot gravitasi yang jelas. Tipografi dot-matrix memberikan sensasi perangkat industri analog yang presisi di tengah era web yang seragam."
  },
  {
    id: "art-03",
    title: "Changelog // System Build 2.0.4",
    excerpt: "Pembaruan arsitektur: Zero-latency window management, Nothing OS 2x2 Bento Widget, dan optimasi font mono.",
    category: "SYSTEM",
    date: "15 OKT 2026",
    readTime: "1 MIN READ",
    bentoType: "vertical-log",
    isFresh: true,
    content: "Changelog 2.0.4:\n- Menghapus 6 icon dock yang berlebihan di tampilan mobile.\n- Memperbaiki hit area touch target minimal 48px.\n- Menambahkan 4 widget esensial: Clock, Quotes, Gallery, Music.\n- Pengurangan bundle size CSS hingga 34%.\n- Zero-latency window management dengan hardware acceleration."
  },
  {
    id: "art-04",
    title: "Acoustic Interfaces: Designing Soundscapes for Studio OS",
    excerpt: "Bagaimana desahan audio haptic lembut meningkatkan kepuasan interaksi pengguna saat menjelajah antarmuka digital.",
    category: "AUDIO",
    date: "10 OKT 2026",
    readTime: "3 MIN READ",
    coverImage: "/images/news/sound-waves.webp",
    bentoType: "square-1x1",
    content: "Suara adalah dimensi ketiga dari antarmuka visual. Dalam rilis ini, kami menyematkan umpan balik audio mikro untuk setiap aksi tombol, pembukaan drawer, dan perpindahan track.\n\nFrekuensi dirancang sangat lembut, berada di rentang frekuensi rendah-menengah untuk memberikan bobot fisik tanpa mengagetkan pendengaran."
  },
  {
    id: "art-05",
    title: "Crafting Spatial Glass: Balancing Transparency & Readability",
    excerpt: "Studi mendalam tentang CSS backdrop-filter blur, border 1px halus, dan ergonomi pencahayaan layar OLED.",
    category: "DESIGN",
    date: "05 OKT 2026",
    readTime: "5 MIN READ",
    coverImage: "/images/news/glass-layers.webp",
    bentoType: "wide-2x1",
    content: "Transparansi kaca digital (glassmorphism) sering kali menjadi bumerang bagi keterbacaan teks jika tidak dikalibrasi dengan presisi.\n\nDalam Studio OS V2.0, kami menggunakan formula backdrop-filter blur 16-24px dikombinasikan dengan surface tint neutral-900/80 dan hairline border 1px putih 10%. Keseimbangan ini mempertahankan ilusi kedalaman spasial sekaligus memastikan teks tetap kontras dan mudah dibaca di segala kondisi pencahayaan."
  },
  {
    id: "art-06",
    title: "The Typography of Silence: Why We Chose Dot-Matrix & Mono",
    excerpt: "Analisis penggunaan tipografi dot-matrix pada perangkat lunak modern untuk mengikis kelelahan membaca visual.",
    category: "DESIGN",
    date: "02 OKT 2026",
    readTime: "4 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=85",
    bentoType: "square-1x1",
    content: "Tipografi dot-matrix mengingatkan kita pada jam digital analog, instrumen laboratorium, dan layar terminal pertama.\n\nDi dunia web di mana huruf sans-serif geometris terlihat homogen, font monospace dot-matrix memberikan identitas taktil yang lugas tanpa pretensi dekoratif."
  },
  {
    id: "art-07",
    title: "Zero CPU Polling: Engineering Low-Energy Web Clocks",
    excerpt: "Mengeliminasi interval 100ms yang memboroskan baterai ponsel menjadi sinkronisasi presisi 1-detik pada boundary detik ke-0.",
    category: "SYSTEM",
    date: "28 SEP 2026",
    readTime: "2 MIN READ",
    bentoType: "vertical-log",
    content: "Changelog Optimasi Daya:\n- Menghapus setInterval bertingkat di 5 widget berbeda.\n- Menggabungkan clock store ke single state listener.\n- Pengurangan konsumsi CPU latar belakang hingga 82%.\n- Frame render stabil 60fps tanpa thermal throttling."
  },
  {
    id: "art-08",
    title: "Spatial Motion: The Physics of Spring Oscillations in Web UI",
    excerpt: "Bagaimana kurva pegas (stiffness: 300, damping: 30) menciptakan ilusi berat fisik dan sentuhan taktil pada layar kaca.",
    category: "DESIGN",
    date: "24 SEP 2026",
    readTime: "5 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=85",
    bentoType: "wide-2x1",
    content: "Animasi linear atau ease-in-out standar terasa mekanis dan kaku. Dengan menerapkan model fisika pegas (spring physics), setiap interaksi sentuh memiliki inersia dan reaksi balik yang terasa alami di jempol pengguna.\n\nDalam rilis ini, seluruh gesture modal sheet dan drawer dikalibrasi menggunakan konstanta spring yang konsisten."
  },
  {
    id: "art-09",
    title: "Micro-Haptics in Web Audio: Designing 40ms Click Oscillators",
    excerpt: "Menggunakan Web Audio API oscillator 80Hz untuk memicu umpan balik mikro pada tombol tanpa aset file audio eksternal.",
    category: "AUDIO",
    date: "19 SEP 2026",
    readTime: "2 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=85",
    bentoType: "square-1x1",
    content: "Alih-alih memuat file MP3 eksternal yang menimbulkan latensi ratusan milidetik, kami memanfaatkan Web Audio API oscillator murni.\n\nSatu pulsa sinus frekuensi 80Hz dengan peluruhan eksponensial 40ms menghasilkan umpan balik taktil yang menyerupai sensasi tombol mekanis nyata."
  },
  {
    id: "art-10",
    title: "Manifesto 2.0: Crafting Tools for Digital Craftsmen",
    excerpt: "Prinsip dasar bagaimana Rasfalz Studio membangun ekosistem perangkat lunak yang menghormati privasi, waktu, dan fokus manusia.",
    category: "STUDIO",
    date: "12 SEP 2026",
    readTime: "4 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85",
    bentoType: "hero-2x2",
    content: "Teknologi seharusnya menjadi pelayan manusia, bukan majikan yang menuntut atensi tiada henti. Dalam Manifesto 2.0 ini kami memaparkan komitmen jangka panjang studio terhadap desain yang tenang, arsitektur modular, dan keterbukaan kode.\n\nKami percaya bahwa perangkat terbaik tidak berteriak untuk diperhatikan, melainkan bekerja dalam keheningan yang anggun."
  },
  {
    id: "art-11",
    title: "Pengumuman Resmi: Peluncuran Rasfalz Studio Redesign V2.0 & Spatial Web Framework",
    excerpt: "Rasfalz Studio resmi membuka rilis publik Redesign V2.0 dengan arsitektur modular tanpa latensi, Nothing Bento Grid, dan integrasi Finder Sidebar.",
    category: "PENGUMUMAN",
    date: "22 OKT 2026",
    readTime: "3 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
    bentoType: "hero-2x2",
    isFresh: true,
    content: "Setelah berbulan-bulan riset arsitektur antarmuka dan eksperimen rekayasa komponen, hari ini kami dengan bangga mengumumkan rilis publik Rasfalz Studio Redesign V2.0.\n\nPembaruan ini menghadirkan perombakan menyeluruh pada sistem window management desktop, dock fluid dengan simulasi fisika spring, Finder-style resizable sidebar, dan 4 widget bento 1:1 Nothing OS untuk perangkat mobile.\n\nSeluruh kode sumber dirancang dengan standar performa zero-layout-shift dan dukungan aksesibilitas WCAG AAA."
  },
  {
    id: "art-12",
    title: "Roadmap Q4 2026: Pembukaan Slot Komisi Desain & Mentorship UI/UX",
    excerpt: "Jadwal pembukaan antrean proyek kuartal keempat untuk enterprise design systems dan program inkubasi desainer interaksi muda.",
    category: "PENGUMUMAN",
    date: "20 OKT 2026",
    readTime: "4 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=85",
    bentoType: "wide-2x1",
    isFresh: false,
    content: "Memasuki kuartal keempat 2026, Rasfalz Studio membuka 3 slot komisi eksklusif untuk perancangan design system multi-platform, spatial interface, dan konsultasi arsitektur frontend.\n\nKami juga meluncurkan program bimbingan 1-on-1 bagi para creative technologist pemula yang ingin mendalami integrasi fisika gerak pada web modern dan estetika Nothing OS."
  },
  {
    id: "art-13",
    title: "Special Launch Offer: Diskon 40% Bundle Koleksi UI Kits & Sound Presets V2.0",
    excerpt: "Rayakan rilis V2.0 dengan penawaran bundle spesial untuk Aura UI Component Kit, Kroma Sound Presets, dan Dot-Matrix Icons.",
    category: "PROMOSI",
    date: "21 OKT 2026",
    readTime: "2 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=85",
    bentoType: "hero-2x2",
    isFresh: true,
    content: "Sebagai bentuk apresiasi bagi komunitas desainer dan developer, kami menghadirkan diskon peluncuran 40% untuk pembelian Studio Asset Bundle.\n\nPaket ini mencakup Aura UI Component Kit (React & Tailwind CSS), 120 WAV sampel audio Kroma Sound Presets, dan 320+ high-DPI vector dot-matrix icons.\n\nGunakan kode kupon `STUDIO20` saat checkout di aplikasi Shop sebelum 31 Oktober 2026."
  },
  {
    id: "art-14",
    title: "Early Bird License: Lifetime Access Aetheria Design Tokens & Variable Collections",
    excerpt: "Dapatkan pembaruan seumur hidup dan integrasi otomatis Figma Variables dengan lisensi pengembang perdana.",
    category: "PROMOSI",
    date: "16 OKT 2026",
    readTime: "3 MIN READ",
    coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=85",
    bentoType: "wide-2x1",
    isFresh: false,
    content: "Aetheria Design Tokens v2 kini hadir dengan arsitektur JSON terpadu yang kompatibel penuh dengan Tailwind CSS v4, Style Dictionary, dan Figma Variables.\n\nLisensi pengembang early bird memberikan akses seumur hidup ke repositori privat, dokumentasi token interaktif, dan pembaruan komponen otomatis tanpa biaya langganan bulanan."
  }
];

export interface NewsConfig {
  title: string;
  subtitle: string;
  categories: string[];
  articles: NewsArticle[];
}

export interface StudioQuote {
  id: string;
  text: string;
  author?: string;
  version?: string;
}

export interface QuoteItem {
  text: string;
  author: string;
}

export const studioQuotes: QuoteItem[] = [
  { text: "Form follows silence.", author: "STUDIO ETHOS" },
  { text: "Pure craft leaves no room for noise.", author: "DESIGN ETHOS" },
  { text: "Simplicity is the ultimate sophistication.", author: "MANIFESTO V2.0" }
];

export interface AppRegistryItem {
  id: string;
  name: string;
  category: string;
  iconName: 'launcher' | 'portfolio' | 'shop' | 'news' | 'music' | 'camera' | 'community' | 'settings';
  isPinnedToDock: boolean;
  isMobileEssential: boolean; // 4 aplikasi utama yang muncul di dock HP
}

export const appRegistry: AppRegistryItem[] = [
  { id: 'app-launcher', name: 'Launcher', category: 'SYSTEM', iconName: 'launcher', isPinnedToDock: true, isMobileEssential: true },
  { id: 'app-portfolio', name: 'Selected Works', category: 'CREATIVE', iconName: 'portfolio', isPinnedToDock: true, isMobileEssential: true },
  { id: 'app-news', name: 'Studio Journal', category: 'EDITORIAL', iconName: 'news', isPinnedToDock: true, isMobileEssential: true },
  { id: 'app-shop', name: 'Studio Shop', category: 'COMMERCE', iconName: 'shop', isPinnedToDock: true, isMobileEssential: false },
  { id: 'app-music', name: 'Sound Lab', category: 'MEDIA', iconName: 'music', isPinnedToDock: true, isMobileEssential: false },
  { id: 'app-camera', name: 'Camera View', category: 'MEDIA', iconName: 'camera', isPinnedToDock: true, isMobileEssential: false },
  { id: 'app-community', name: 'Community Hub', category: 'SOCIAL', iconName: 'community', isPinnedToDock: true, isMobileEssential: false },
  { id: 'app-settings', name: 'Preferences', category: 'SYSTEM', iconName: 'settings', isPinnedToDock: true, isMobileEssential: true }
];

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
  apps: AppDefinition[];
  system: any;
  wallpapers: WallpaperItem[];
  gallery: GalleryItem[];
  news: NewsConfig;
  studioArticles?: NewsArticle[];
  quotes?: StudioQuote[];
  mobileHome?: typeof mobileHomeConfig;
  appRegistry?: AppRegistryItem[];
}

export const mobileHomeConfig = {
  quote: {
    text: "Simplicity is the ultimate sophistication.",
    source: "STUDIO ETHOS"
  },
  galleryPreview: {
    id: "work-01",
    title: "Monochrome Identity",
    imageUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=85",
    tag: "WORKS // 01"
  },
  musicPreview: {
    title: "Midnight Ambient Echoes",
    artist: "Rasfalz Sound Lab",
    isPlaying: false
  }
};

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

  // 6. OS APPS & LAUNCHER REGISTRY (macOS Squircle System)
  apps: [
    { id: 'music', name: 'Music', iconName: 'Music', gradient: 'from-rose-500 to-red-600', description: 'Audio player & soundtracks', category: 'Media', route: '/music' },
    { id: 'portfolio', name: 'Portfolio', iconName: 'FolderGit2', gradient: 'from-sky-500 to-blue-600', description: 'Selected design cases & code', category: 'Work', route: '/portfolio' },
    { id: 'news', name: 'News', iconName: 'Newspaper', gradient: 'from-amber-500 to-orange-600', description: 'Design journal & essays', category: 'Media', route: '/news' },
    { id: 'shop', name: 'Shop', iconName: 'ShoppingBag', gradient: 'from-emerald-500 to-teal-700', description: 'Studio assets & services', category: 'Commerce', route: '/shop' },
    { id: 'camera', name: 'Camera', iconName: 'Camera', gradient: 'from-neutral-700 to-neutral-900', description: 'Visual viewfinder & gallery', category: 'Create', route: '/camera' },
    { id: 'community', name: 'Community', iconName: 'MessageSquareQuote', gradient: 'from-teal-500 to-emerald-600', description: 'Community discussions & groups', category: 'Connect', route: '/community' },
    { id: 'social', name: 'Connect', iconName: 'Share2', gradient: 'from-purple-500 to-indigo-600', description: 'Digital channels & links', category: 'Connect', route: '/social' },
    { id: 'about', name: 'About', iconName: 'User', gradient: 'from-zinc-700 to-zinc-900', description: 'Studio biography & profile', category: 'Studio', route: '/profile' },
    { id: 'brand', name: 'Identity', iconName: 'Sparkles', gradient: 'from-yellow-500 to-amber-700', description: 'Visual design system', category: 'Design', route: '/identity' },
    { id: 'donate', name: 'Support', iconName: 'Heart', gradient: 'from-pink-500 to-rose-600', description: 'Community support & sponsorship', category: 'Support', route: '/donation' },
    { id: 'settings', name: 'Settings', iconName: 'Settings', gradient: 'from-slate-600 to-slate-800', description: 'Preferences & accessibility', category: 'System', route: '/accessibility' },
  ] as AppDefinition[],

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
    // Pexels – Dark theme
    {
      id: 'pexels-dark-forest',
      name: 'Midnight Forest',
      url: 'https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
      thumbnail: 'https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg?auto=compress&cs=tinysrgb&w=400&h=250&fit=crop',
      description: 'Deep woodland canopy at dusk — dark tonal depth for focused work.',
    },
    {
      id: 'pexels-dark-cosmos',
      name: 'Deep Cosmos',
      url: 'https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
      thumbnail: 'https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg?auto=compress&cs=tinysrgb&w=400&h=250&fit=crop',
      description: 'Starfield expanse — vast, quiet, and dark as the studio ethos demands.',
    },
    // Pexels – Light theme
    {
      id: 'pexels-light-fog',
      name: 'Morning Fog',
      url: 'https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
      thumbnail: 'https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=400&h=250&fit=crop',
      description: 'Soft misty valley at dawn — airy and luminous for light mode work.',
    },
    {
      id: 'pexels-light-sand',
      name: 'Pale Dunes',
      url: 'https://images.pexels.com/photos/2387418/pexels-photo-2387418.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
      thumbnail: 'https://images.pexels.com/photos/2387418/pexels-photo-2387418.jpeg?auto=compress&cs=tinysrgb&w=400&h=250&fit=crop',
      description: 'Bleached sand texture under overcast light — neutral and clean.',
    },
  ] as WallpaperItem[],

  // 9. STUDIO CURATED GALLERY
  gallery: [
    {
      id: 'photo-1',
      title: 'Architecture Study',
      category: 'Spatial Design',
      imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
      year: '2026',
    },
    {
      id: 'photo-2',
      title: 'Minimalist Geometry',
      category: 'Abstract 3D',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=85',
      year: '2026',
    },
    {
      id: 'photo-3',
      title: 'Ambient Horizon',
      category: 'Digital Art',
      imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=85',
      year: '2025',
    },
    {
      id: 'photo-4',
      title: 'Monochrome Shadows',
      category: 'Photography',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=85',
      year: '2025',
    },
  ] as GalleryItem[],

  // 10. STUDIO DISPATCH & EDITORIAL NEWS (BENTO ARCHITECTURE)
  news: {
    title: 'Studio Dispatch & Insights',
    subtitle: 'Catatan kurasi seputar desain antarmuka, arsitektur frontend, dan wawasan studio.',
    categories: ['ALL', 'BERITA TERBARU', 'PENGUMUMAN', 'DESAIN', 'SISTEM', 'AUDIO', 'PROMOSI'],
    articles: studioArticles,
  },
  studioArticles,

  // 11. STUDIO MANIFESTO & QUOTES (NOTHING OS)
  quotes: [
    { id: 'q-1', text: 'Form follows silence.', author: 'RASFALZ', version: 'V2.0' },
    { id: 'q-2', text: 'Crafting digital clarity.', author: 'RASFALZ', version: 'V2.0' },
    { id: 'q-3', text: 'Invisible interfaces reveal pure human intent.', author: 'RASFALZ', version: 'V2.0' },
    { id: 'q-4', text: 'Simplicity is the ultimate sophistication.', author: 'RASFALZ', version: 'V2.0' },
    { id: 'q-5', text: 'Precision in code. Serenity in design.', author: 'RASFALZ', version: 'V2.0' },
  ] as StudioQuote[],

  // 12. MOBILE 100DVH HOMESCREEN DATA (NOTHING OS 4-BENTO)
  mobileHome: mobileHomeConfig,

  // 13. DOCK & LAUNCHER APP REGISTRY
  appRegistry,
};

export default siteConfig;
