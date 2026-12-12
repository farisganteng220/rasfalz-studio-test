/**
 * Nothing OS Homescreen Apps Configuration
 * Row 6 Apps & Bottom Dock Apps
 */

export const row6Apps = [
  {
    id: 'portfolio',
    name: 'Portofolio',
    route: '/portfolio',
    icon: 'FolderGit2',
    description: 'Koleksi studi kasus desain & rekayasa perangkat lunak',
  },
  {
    id: 'profile',
    name: 'Profil / About',
    route: '/profile',
    icon: 'User',
    description: 'Profil studio, kapabilitas, dan filosofi desain',
  },
  {
    id: 'social',
    name: 'Sosial Media',
    route: '/social',
    icon: 'Share2',
    description: 'Kanal komunikasi resmi & jejaring media sosial',
  },
  {
    id: 'shop',
    name: 'Shop / Orders',
    route: '/shop',
    icon: 'ShoppingBag',
    description: 'Aset antarmuka pengguna, ikon kit, dan merchandise',
  },
];

export const dockApps = [
  {
    id: 'contact',
    name: 'Kontak',
    route: '/profile',
    icon: 'Mail',
    description: 'Hubungi studio secara langsung via surel atau pesan',
  },
  {
    id: 'community',
    name: 'Komunitas',
    route: '/community',
    icon: 'Users',
    description: 'Forum diskusi dan hub kolaborasi pengembang',
  },
  {
    id: 'news',
    name: 'Berita',
    route: '/news',
    icon: 'Newspaper',
    description: 'Warta jurnal, artikel teknologi, dan esai desain',
  },
  {
    id: 'camera',
    name: 'Kamera',
    route: '/camera',
    icon: 'Camera',
    description: 'Kamera optik, viewfinder, dan galeri visual',
  },
];

export const allHomeApps = [
  ...row6Apps,
  ...dockApps,
  {
    id: 'music',
    name: 'Musik Studio',
    route: '/music',
    icon: 'Disc3',
    description: 'Pemutar audio dan stasiun radio ambient',
  },
  {
    id: 'accessibility',
    name: 'Aksesibilitas',
    route: '/accessibility',
    icon: 'Eye',
    description: 'Pengaturan kontras tinggi, gerakan, dan aksesibilitas',
  },
  {
    id: 'donation',
    name: 'Donation / Support',
    route: '/donation',
    icon: 'Heart',
    description: 'Dukungan untuk riset teknologi dan desain independen',
  },
  {
    id: 'identity',
    name: 'Visual Identity',
    route: '/identity',
    icon: 'Palette',
    description: 'Pedoman identitas visual, logo, dan token warna',
  },
];

export default {
  row6Apps,
  dockApps,
  allHomeApps,
};
