export interface SidebarItemDef {
  id: string;
  label: string;
  iconName: string;
  route?: string;
  hash?: string;
  type?: 'app' | 'action' | 'contextual';
  tagColor?: string;
  badge?: string;
  description?: string;
}

export interface SidebarSectionDef {
  id: string;
  title: string;
  items: SidebarItemDef[];
}

export interface TagDef {
  id: string;
  label: string;
  color: string;
  categoryMatch: string[];
}

// 1. Global Favorites Section (Shared across all 11 apps)
export const GLOBAL_FAVORITES: SidebarItemDef[] = [
  {
    id: 'recents',
    label: 'Recents',
    iconName: 'Clock',
    type: 'action',
    description: 'Recently accessed apps, case studies, and studio dispatches',
  },
  {
    id: 'shared',
    label: 'Shared',
    iconName: 'FolderHeart',
    type: 'action',
    description: 'Curated public links, CV, brand kit, and collaborative socials',
  },
  {
    id: 'profile',
    label: 'Profile',
    iconName: 'User',
    route: '/profile',
    type: 'app',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    iconName: 'Briefcase',
    route: '/portfolio',
    type: 'app',
  },
  {
    id: 'camera',
    label: 'Camera',
    iconName: 'Camera',
    route: '/camera',
    type: 'app',
  },
  {
    id: 'music',
    label: 'Music',
    iconName: 'Music',
    route: '/music',
    type: 'app',
  },
  {
    id: 'news',
    label: 'News',
    iconName: 'Newspaper',
    route: '/news',
    type: 'app',
  },
  {
    id: 'social',
    label: 'Social Media',
    iconName: 'Share2',
    route: '/social',
    type: 'app',
  },
  {
    id: 'community',
    label: 'Community',
    iconName: 'Users',
    route: '/community',
    type: 'app',
  },
  {
    id: 'shop',
    label: 'Shop / Orders',
    iconName: 'ShoppingBag',
    route: '/shop',
    type: 'app',
  },
  {
    id: 'donation',
    label: 'Donation',
    iconName: 'Heart',
    route: '/donation',
    type: 'app',
  },
  {
    id: 'identity',
    label: 'Visual Identity',
    iconName: 'Palette',
    route: '/identity',
    type: 'app',
  },
  {
    id: 'accessibility',
    label: 'Accessibility',
    iconName: 'Sliders',
    route: '/accessibility',
    type: 'app',
  },
];

// 2. Global Locations Section (External & Virtual Studio Links)
export const GLOBAL_LOCATIONS: SidebarItemDef[] = [
  {
    id: 'cloud-drive',
    label: 'Cloud Drive',
    iconName: 'Cloud',
    type: 'action',
    description: 'Downloadable studio assets, CV, brand guidelines, and case study briefs',
  },
  {
    id: 'home',
    label: 'Home',
    iconName: 'Home',
    type: 'action',
    description: 'Return to interactive desktop canvas and widget stack',
  },
  {
    id: 'portfolio-hd',
    label: 'Portfolio HD',
    iconName: 'HardDrive',
    type: 'action',
    description: 'Archival studio drive containing high-resolution case studies and photography',
  },
  {
    id: 'contact-airdrop',
    label: 'Contact / AirDrop',
    iconName: 'Radio',
    type: 'action',
    description: 'Direct communication portal with instant WhatsApp and Email dispatch',
  },
];

// 3. Global Multi-Select Filter Tags
export const GLOBAL_TAGS: TagDef[] = [
  { id: 'tag-web', label: 'Web', color: '#3B82F6', categoryMatch: ['Web', 'Code & Open Source', 'Templates'] },
  { id: 'tag-mobile', label: 'Mobile', color: '#10B981', categoryMatch: ['App', 'Mobile', 'UI/UX', 'UI/UX Design'] },
  { id: 'tag-uiux', label: 'UI/UX', color: '#8B5CF6', categoryMatch: ['UI/UX', 'UI/UX Design', 'Visual Design & Life', 'Design'] },
  { id: 'tag-branding', label: 'Branding', color: '#F97316', categoryMatch: ['Branding', 'Graphic Design', 'Identity', 'Prints'] },
  { id: 'tag-photography', label: 'Photography', color: '#EC4899', categoryMatch: ['Photography', 'Analogue', 'Portraits'] },
  { id: 'tag-featured', label: 'Featured', color: '#EF4444', categoryMatch: ['Featured', 'Selected Case Studies', 'BOOST'] },
];

// 4. Per-App Contextual Sections (Shown at the top below the toolbar, header = app name)
export const APP_CONTEXTUAL_SECTIONS: Record<string, { title: string; items: SidebarItemDef[] }> = {
  portfolio: {
    title: 'Selected Works',
    items: [
      { id: 'portfolio-all', label: 'All Works', hash: 'all', iconName: 'Layers' },
      { id: 'portfolio-web', label: 'Web Engineering', hash: 'web', iconName: 'Layout' },
      { id: 'portfolio-brand', label: 'Brand Systems', hash: 'brand', iconName: 'Sparkles' },
    ],
  },
  camera: {
    title: 'Camera & Gallery',
    items: [
      { id: 'camera-viewfinder', label: 'Kamera', hash: 'camera', iconName: 'Camera' },
      { id: 'camera-albums', label: 'Album', hash: 'album', iconName: 'Folder' },
    ],
  },
  music: {
    title: 'Music Player',
    items: [
      { id: 'music-queue', label: 'Now Playing', hash: 'queue', iconName: 'Disc' },
      { id: 'music-library', label: 'Library', hash: 'library', iconName: 'Library' },
      { id: 'music-recent', label: 'Recently Played', hash: 'recently-played', iconName: 'Clock' },
    ],
  },
  news: {
    title: 'Kategori Berita',
    items: [
      { id: 'news-all', label: 'Semua Berita', hash: 'all', iconName: 'Layers', badge: '14' },
      { id: 'news-lainnya', label: 'Lainnya', hash: 'lainnya', iconName: 'Tag', badge: '3 Kat' },
    ],
  },
  social: {
    title: 'Official Social Channels',
    items: [
      { id: 'social-all', label: 'All Channels', hash: 'channels', iconName: 'Globe' },
    ],
  },
  community: {
    title: 'Community Hub',
    items: [
      { id: 'community-all', label: 'All Gateways', hash: 'all', iconName: 'Globe' },
      { id: 'community-channels', label: 'Channels', hash: 'channels', iconName: 'Radio' },
      { id: 'community-groups', label: 'Group Komunitas', hash: 'groups', iconName: 'Users' },
    ],
  },
  shop: {
    title: 'Shop & Services',
    items: [
      { id: 'shop-products', label: 'Products', hash: 'products', iconName: 'Package', badge: '6' },
      { id: 'shop-stores', label: 'Toko Online', hash: 'online-stores', iconName: 'Store', badge: '2' },
      { id: 'shop-commission', label: 'Commission', hash: 'commission', iconName: 'Sparkles', badge: '3' },
      { id: 'shop-contact', label: 'Contact Us', hash: 'contact', iconName: 'MessageSquare', badge: 'Fast' },
    ],
  },
  donation: {
    title: 'Studio Patronage',
    items: [
      { id: 'donation-backing', label: 'Patronage Hub', hash: 'backing', iconName: 'HeartHandshake' },
      { id: 'donation-links', label: 'Link Donasi', hash: 'links', iconName: 'ExternalLink' },
    ],
  },
  identity: {
    title: 'Visual Identity',
    items: [
      { id: 'identity-logo', label: 'Logo System', hash: 'logo', iconName: 'Shapes' },
      { id: 'identity-colors', label: 'Color Palette', hash: 'colors', iconName: 'Palette' },
      { id: 'identity-typography', label: 'Typography', hash: 'typography', iconName: 'Type' },
      { id: 'identity-downloads', label: 'Brand Assets', hash: 'downloads', iconName: 'Download' },
    ],
  },
  profile: {
    title: 'Profile & About',
    items: [
      { id: 'profile-identity', label: 'Identity & Manifesto', hash: 'identity', iconName: 'User' },
      { id: 'profile-capabilities', label: 'Capabilities', hash: 'capabilities', iconName: 'Sparkles' },
      { id: 'profile-education', label: 'Education', hash: 'education', iconName: 'GraduationCap' },
      { id: 'profile-channels', label: 'Direct Channels', hash: 'channels', iconName: 'Mail' },
    ],
  },
  accessibility: {
    title: 'Accessibility System',
    items: [
      { id: 'a11y-vision', label: 'Tampilan & Kontras', hash: 'vision', iconName: 'Eye' },
      { id: 'a11y-motion', label: 'Gerakan & Animasi', hash: 'motion', iconName: 'Sliders' },
      { id: 'a11y-reading', label: 'Keterbacaan & Fokus', hash: 'reading', iconName: 'Type' },
      { id: 'a11y-system', label: 'Sistem & Audio', hash: 'system', iconName: 'Volume2' },
    ],
  },
};
