export type AppGroup = 'Me' | 'Work' | 'Create' | 'Media' | 'Connect' | 'Commerce' | 'System';

export interface AppDefinition {
  id: string;
  name: string;
  route: string;
  iconName: string;
  group: AppGroup;
  description: string;
  accentColor?: string;
  badge?: string;
  defaultWidth?: number;
  defaultHeight?: number;
}

export interface WindowInstance {
  id: string;
  appId: string;
  title: string;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
}

export type ThemeMode = 'dark' | 'light' | 'auto';
export type WallpaperKey = 'void' | 'charcoal' | 'aurora' | 'grain' | 'obsidian' | 'pixel_bulb' | 'rainbow' | 'botanical' | 'bridge' | 'mesh' | string;
export type ColorBlindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';

export type CursorSpeed = 'fast' | 'instant' | 'smooth';

export interface SettingsState {
  theme: ThemeMode;
  accentColor: string;
  wallpaper: WallpaperKey;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  textScale: '100%' | '115%' | '130%';
  dyslexiaFont: boolean;
  highContrast: boolean;
  grayscale: boolean;
  reduceMotion: boolean;
  enhancedFocusRing: boolean;
  lineSpacing: 'normal' | 'relaxed' | 'loose';
  cursorSize: 'normal' | 'large' | 'xl';
  cursorSpeed: CursorSpeed;
  language: 'id' | 'en';
  colorBlindMode: ColorBlindMode;
  ttsEnabled: boolean;
  windowControlsPosition: 'left' | 'right';
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  coverUrl: string;
  youtubeId: string;
  youtubeUrl?: string;
  frequencyPreset?: number[];
  lyrics?: { time: number; text: string }[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'UI/UX Design' | 'Graphic Design' | 'Motion Graphic' | 'Branding' | 'Web' | 'App' | 'UI/UX' | 'Photography';
  year: string;
  client: string;
  role: string;
  tools: string[];
  timeline: string;
  problem: string;
  process: string;
  solution: string;
  results: string;
  coverImage: string;
  galleryImages: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: 'Templates' | 'Prints' | 'Merch' | 'Services';
  price: number; // IDR or formatted
  formattedPrice: string;
  rating: number;
  salesCount: number;
  image: string;
  description: string;
  features: string[];
  inStock: boolean;
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

export interface OrderItem {
  orderId: string;
  date: string;
  items: CartItem[];
  total: string;
  status: 'Placed' | 'Processing' | 'Shipped' | 'Completed';
  customerName: string;
  notes?: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string[];
  coverImage: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
}

export interface SocialAccount {
  id: string;
  platform: string;
  handle: string;
  followers: string;
  url: string;
  avatar: string;
  badge: string;
  recentPosts: {
    id: string;
    image: string;
    caption: string;
    likes: number;
    date: string;
  }[];
}

export interface CommunityPost {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  date: string;
  content: string;
  likes: number;
  isLiked?: boolean;
  repliesCount: number;
}

export interface WidgetItem {
  id: string;
  type: 'upNext' | 'events' | 'weather' | 'watchlist' | 'photo' | 'customCountdown' | 'customHabit' | 'customClock';
  title: string;
  category: string;
  description: string;
  shape?: 'flower' | 'blob' | 'card' | 'pill';
  enabled: boolean;
  x?: number;
  y?: number;
}
