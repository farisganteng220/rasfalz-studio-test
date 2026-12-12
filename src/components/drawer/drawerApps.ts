import {
  FolderGit2,
  Sparkles,
  Camera,
  Share2,
  Users,
  User,
  Music,
  Newspaper,
  ShoppingBag,
  Heart,
  Sliders,
  type LucideIcon,
} from 'lucide-react';

export interface DrawerAppItem {
  id: string;
  name: string;
  group: 'Kreatif' | 'Sosial' | 'Media' | 'Layanan';
  route: string;
  icon: LucideIcon;
  iconName: string;
  isSuggested?: boolean;
  description?: string;
}

export const DRAWER_GROUPS: Array<'Kreatif' | 'Sosial' | 'Media' | 'Layanan'> = [
  'Kreatif',
  'Sosial',
  'Media',
  'Layanan',
];

export const DRAWER_APPS: DrawerAppItem[] = [
  // --- KREATIF ---
  {
    id: 'portfolio',
    name: 'Portofolio',
    group: 'Kreatif',
    route: '/portfolio',
    icon: FolderGit2,
    iconName: 'FolderGit2',
    isSuggested: true,
    description: 'Selected works, case studies, & experiments',
  },
  {
    id: 'identity',
    name: 'Visual Identity',
    group: 'Kreatif',
    route: '/identity',
    icon: Sparkles,
    iconName: 'Sparkles',
    description: 'Brand identity system, design assets, & tokens',
  },
  {
    id: 'camera',
    name: 'Kamera',
    group: 'Kreatif',
    route: '/camera',
    icon: Camera,
    iconName: 'Camera',
    isSuggested: true,
    description: 'Visual gallery, photography, & optical lab',
  },

  // --- SOSIAL ---
  {
    id: 'social',
    name: 'Sosial Media',
    group: 'Sosial',
    route: '/social',
    icon: Share2,
    iconName: 'Share2',
    description: 'Social feed, connections, & channels',
  },
  {
    id: 'community',
    name: 'Komunitas',
    group: 'Sosial',
    route: '/community',
    icon: Users,
    iconName: 'Users',
    isSuggested: true,
    description: 'Creative community, Discord, & discussions',
  },
  {
    id: 'profile',
    name: 'Profil Us',
    group: 'Sosial',
    route: '/profile',
    icon: User,
    iconName: 'User',
    description: 'Studio manifesto, biography, & vision',
  },

  // --- MEDIA ---
  {
    id: 'music',
    name: 'Musik',
    group: 'Media',
    route: '/music',
    icon: Music,
    iconName: 'Music',
    description: 'Ambient sound lab, curated tracks, & audio',
  },
  {
    id: 'news',
    name: 'Berita',
    group: 'Media',
    route: '/news',
    icon: Newspaper,
    iconName: 'Newspaper',
    isSuggested: true,
    description: 'Studio essays, journal, & dispatches',
  },

  // --- LAYANAN ---
  {
    id: 'shop',
    name: 'Shop/Order',
    group: 'Layanan',
    route: '/shop',
    icon: ShoppingBag,
    iconName: 'ShoppingBag',
    description: 'Merchandise catalog, creative services, & custom order',
  },
  {
    id: 'donation',
    name: 'Donation',
    group: 'Layanan',
    route: '/donation',
    icon: Heart,
    iconName: 'Heart',
    description: 'Support independent creative research & tools',
  },
  {
    id: 'accessibility',
    name: 'Aksesibilitas',
    group: 'Layanan',
    route: '/accessibility',
    icon: Sliders,
    iconName: 'Sliders',
    description: 'Accessibility toggles, contrast, & display controls',
  },
];
