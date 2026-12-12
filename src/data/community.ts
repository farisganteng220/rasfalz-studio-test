export interface CommunityHubItem {
  id: string;
  platform: 'whatsapp' | 'telegram';
  badge: string;
  title: string;
  description: string;
  cta: string;
  url: string;
  category: 'groups' | 'channels';
  memberCount: string;
  verified: boolean;
}

export const COMMUNITY_HUBS: CommunityHubItem[] = [
  {
    id: 'whatsapp-group',
    platform: 'whatsapp',
    badge: 'COMMUNITY DISCUSSION',
    title: 'Rasfalz Studio Creative Community',
    description: 'Ruang diskusi interaktif sesama kreator, networking, dan sesi tanya jawab seputar desain sistem, kode antarmuka, dan arsitektur web modern.',
    cta: 'Gabung Grup WhatsApp →',
    url: 'https://chat.whatsapp.com/RasfalzCreativeCommunity',
    category: 'groups',
    memberCount: '1.2K+ Kreator Aktif',
    verified: true,
  },
  {
    id: 'whatsapp-channel',
    platform: 'whatsapp',
    badge: 'OFFICIAL BROADCAST',
    title: 'Rasfalz Studio Broadcast Channel',
    description: 'Saluran siaran resmi pembaruan proyek, artikel kurasi, dispatches teknis, dan rilis karya studio langsung tanpa notifikasi spam chat.',
    cta: 'Ikuti Saluran WhatsApp →',
    url: 'https://whatsapp.com/channel/0029VaRasfalzBroadcast',
    category: 'channels',
    memberCount: '3.4K+ Pengikut',
    verified: true,
  },
  {
    id: 'telegram-group',
    platform: 'telegram',
    badge: 'COMMUNITY DISCUSSION',
    title: 'Rasfalz Studio Global Discussion',
    description: 'Forum diskusi publik santai seputar desain antarmuka, eksplorasi teknologi, tips rekayasa frontend, dan kolaborasi kreatif lintas platform.',
    cta: 'Buka Grup Telegram →',
    url: 'https://t.me/rasfalz_global_discussion',
    category: 'groups',
    memberCount: '2.1K+ Anggota',
    verified: true,
  },
  {
    id: 'telegram-channel',
    platform: 'telegram',
    badge: 'OFFICIAL BROADCAST & ASSETS',
    title: 'Rasfalz Studio Official Assets & News',
    description: 'Arsip aset desain resmi, resource UI/UX gratis, kit tipografi dot-matrix, snippet kode open-source, dan pengumuman rilis studio.',
    cta: 'Langganan Kanal Telegram →',
    url: 'https://t.me/rasfalz_official_channel',
    category: 'channels',
    memberCount: '5.8K+ Pelanggan',
    verified: true,
  },
];

export default COMMUNITY_HUBS;
