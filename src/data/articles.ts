import { ArticleItem } from '../types';

export const ARTICLES: ArticleItem[] = [
  // -------------------------------------------------------------
  // 1. KATEGORI: BERITA TERBARU
  // -------------------------------------------------------------
  {
    id: 'building-fluid-os-websites',
    title: 'Designing Websites Like Operating Systems: Why Spatial Interfaces Matter',
    category: 'Berita Terbaru',
    date: '12 Feb 2026',
    readTime: '5 min read',
    excerpt: 'How multi-window workflows, spring physics, and persistent docks create more exploratory digital portfolios than traditional linear pages.',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'The traditional portfolio website often behaves like a printed brochure converted into HTML: hero header, three card features, a list of projects, and a contact form at the bottom.',
      'By treating the browser as a responsive operating system workspace, visitors regain control over what they inspect. They can leave a music track running while browsing photography, or keep code notes visible alongside a design system preview.',
      'Using CSS custom variables for accent tones ensures that visual identity remains cohesive without requiring hard page refreshes.',
      'The key engineering challenge is managing focus hierarchy and window coordinates while ensuring keyboard accessibility and mobile reflow stay crisp.',
    ],
  },
  {
    id: 'filosofi-dot-matrix-ui',
    title: 'Filosofi Antarmuka Dot-Matrix: Dari Papan Analog ke Web Modern',
    category: 'Berita Terbaru',
    date: '10 Feb 2026',
    readTime: '4 min read',
    excerpt: 'Eksplorasi penggunaan grid matriks titik pada layar digital untuk menghadirkan kejelasan hierarki tanpa mengorbankan estetika minimalis.',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Tipografi matriks titik berakar dari display stasiun kereta dan instrumen audio analog dekade 1980-an. Batasan piksel fisik saat itu memaksa tipografer menyederhanakan bentuk huruf menjadi esensi paling murni.',
      'Di era layar resolusi tinggi retina, membawa kembali dot-matrix bukan sekadar nostalgia retro. Pola kisi monospaced memberikan struktur visual yang teratur, membuat judul teknis langsung mudah dibedakan dari teks artikel naratif.',
      'Pada implementasi CSS, kami memadukan font dot-matrix untuk header dengan font sans-serif berdaya baca tinggi untuk body copy. Kontras tekstur ini menciptakan ritme baca yang nyaman bagi mata pembaca.',
      'Pendekatan ini membuktikan bahwa batasan geometri visual justru mampu menghasilkan karakter khas yang membedakan identitas studio dari tampilan web generik.',
    ],
  },
  {
    id: 'rekayasa-haptic-dan-audio',
    title: 'Rekayasa Haptic & Audio Feedback pada Komponen Web Interaktif',
    category: 'Berita Terbaru',
    date: '04 Feb 2026',
    readTime: '5 min read',
    excerpt: 'Bagaimana sinyal audio frekuensi rendah dan Web Vibration API memperkuat sensasi sentuhan fisik pada navigasi antarmuka digital.',
    coverImage: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Sebagian besar interaksi web modern terasa hampa sentuhan: klik mouse dan tap kaca ponsel seringkali hanya memicu animasi visual tanpa konfirmasi fisik.',
      'Dengan memanfaatkan Web Vibration API untuk perangkat mobile dan Web Audio API dengan buffer sintesis mikro untuk desktop, kami membangun umpan balik yang selaras dengan perpindahan jendela dan tombol fisik Nothing OS.',
      'Kuncinya adalah durasi dan amplitudo. Pulsa getar harus sangat singkat, berkisar antara 8 hingga 15 milidetik, sementara efek suara klik diposisikan pada frekuensi rendah di bawah 800 Hz agar tidak mengganggu audio latar.',
      'Setiap pengguna juga diberikan kendali penuh melalui pengaturan sistem untuk mematikan efek ini, memastikan aksesibilitas tetap menjadi prioritas utama.',
    ],
  },

  // -------------------------------------------------------------
  // 2. KATEGORI: PENGUMUMAN
  // -------------------------------------------------------------
  {
    id: 'rilis-studio-os-v2',
    title: 'Rilis Resmi Rasfalz Studio OS V2.0: Redesain Bento Grid & Staggered Navigation',
    category: 'Pengumuman',
    date: '01 Feb 2026',
    readTime: '3 min read',
    excerpt: 'Pembaruan arsitektur sistem V2.0 resmi diluncurkan dengan antarmuka Bento Grid editorial, integrasi Staggered Menu smartphone, dan performa tinggi.',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Kami dengan bangga mengumumkan peluncuran versi terbaru Rasfalz Studio OS V2.0. Pembaruan ini menandai evolusi penting dalam cara pengunjung berinteraksi dengan arsip kerja dan eksplorasi studio.',
      'Fitur utama yang kami rilis mencakup: perombakan antarmuka artikel berita dengan Bento Grid asimetris ala Apple News dan Linear, navigasi Staggered Menu berbasis GSAP untuk smartphone, dan penghapusan total elemen visual yang bising.',
      'Seluruh kode telah dioptimalkan agar berjalan ringan tanpa lag, mempertahankan kecepatan render 60 FPS baik di peramban desktop maupun ponsel.',
    ],
  },
  {
    id: 'pembukaan-slot-komisi-q1-2026',
    title: 'Pembukaan Kuota Proyek Kreatif & UI/UX Commission Periode Q1-Q2 2026',
    category: 'Pengumuman',
    date: '25 Jan 2026',
    readTime: '3 min read',
    excerpt: 'Studio resmi membuka kuota proyek baru untuk perancangan visual identity, desain antarmuka hardware-inspired, dan interaksi web eksperimental.',
    coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Memasuki awal kuartal pertama tahun 2026, Rasfalz Studio kembali membuka 3 slot kolaborasi terpilih untuk klien korporasi, studio independen, dan kreator produk digital.',
      'Layanan yang kami tawarkan berfokus pada: audit arsitektur desain antarmuka, perancangan prototipe web interaktif dengan fisika spring, dan pembuatan sistem identitas visual berbasis industri estetika gelap.',
      'Bagi calon kolaborator yang berminat, brief proyek dan penjadwalan diskusi awal dapat diajukan langsung melalui aplikasi Shop & Commission atau melalui email resmi studio.',
    ],
  },
  {
    id: 'migrasi-cloud-drive-dan-cdn',
    title: 'Pembaruan Infrastruktur Cloud Drive & Repositori Aset Desain Studio',
    category: 'Pengumuman',
    date: '15 Jan 2026',
    readTime: '4 min read',
    excerpt: 'Pemberitahuan migrasi penyimpanan aset desain, icon pack Nothing OS, dan dokumentasi guideline studio ke jaringan edge terdistribusi.',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Untuk meningkatkan kecepatan unduhan paket aset dan materi presentasi portofolio, repositori Cloud Drive studio kini telah selesai dimigrasikan ke edge storage berkecepatan tinggi.',
      'Pengunjung kini dapat mengunduh wallpaper resolusi 4K, kit tipografi dot-matrix, dan berkas panduan merek dalam hitungan detik tanpa hambatan limit unduh.',
      'Seluruh tautan unduhan publik di aplikasi Finder Desktop dan Mobile Drawer telah otomatis diselaraskan ke endpoint baru.',
    ],
  },

  // -------------------------------------------------------------
  // 3. KATEGORI: PROMOSI
  // -------------------------------------------------------------
  {
    id: 'launch-promo-asset-pack-nothing-ui',
    title: 'Special Launch Promo: Bundel Asset Pack Nothing Dot-Matrix UI Diskon 40%',
    category: 'Promosi',
    date: '08 Feb 2026',
    readTime: '3 min read',
    excerpt: 'Dapatkan koleksi lengkap 120+ komponen Figma, font monospaced dot-matrix, dan sound effect tactile dengan penawaran khusus peluncuran V2.0.',
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Merayakan perilisan sistem antarmuka V2.0, kami merilis paket aset terlengkap bagi desainer UI/UX dan developer web yang ingin membangun pengalaman bernuansa Nothing OS.',
      'Paket ini mencakup: 120+ komponen Figma auto-layout, berkas font web dot-matrix berlisensi penuh, 25 sampel audio click frekuensi rendah, serta template siap pakai.',
      'Gunakan kode promo LAUNCHV2 saat checkout di aplikasi Shop Studio untuk memperoleh potongan harga langsung sebesar 40%. Penawaran berlaku hingga akhir Februari 2026.',
    ],
  },
  {
    id: 'promo-lisensi-komersial-design-system',
    title: 'Penawaran Eksklusif: Lisensi Komersial Design System & Iconography Studio',
    category: 'Promosi',
    date: '28 Jan 2026',
    readTime: '4 min read',
    excerpt: 'Akses seumur hidup ke seluruh library komponen web berbasis Nothing OS dark aesthetic, termasuk pembaruan gratis selamanya.',
    coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Bagi agensi digital dan pengembang perangkat lunak, kami kini menyediakan lisensi komersial tanpa batas proyek untuk sistem desain Rasfalz Studio.',
      'Lisensi ini mencakup kebebasan memodifikasi token warna, mendistribusikan aplikasi turunan, serta akses prioritas ke pembaruan komponen di masa mendatang.',
      'Dapatkan harga spesial early-adopter sebelum kenaikan harga di rilis mayor berikutnya melalui menu Shop & Services.',
    ],
  },
  {
    id: 'diskon-konsultasi-portofolio-digital',
    title: 'Diskon Awal Tahun: Sesi Konsultasi Portofolio Digital & Audit Interaksi Frontend',
    category: 'Promosi',
    date: '12 Jan 2026',
    readTime: '3 min read',
    excerpt: 'Sesi review 1-on-1 mendalam untuk desainer dan developer independen yang ingin mematangkan estetika tactile dan performa web mereka.',
    coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
    author: {
      name: 'Rasfalz',
      role: 'Creative Technologist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    content: [
      'Ingin mengubah portofolio biasa menjadi karya interaktif yang memikat klien internasional? Kami membuka sesi konsultasi dan audit teknis 1-on-1 selama 60 menit.',
      'Dalam sesi ini, kita akan membedah: struktur tipografi, kurasi proyek fotografi/desain, optimalisasi micro-interactions, dan strategi storytelling digital.',
      'Diskon sebesar 30% tersedia terbatas untuk 5 pendaftar pertama setiap bulannya melalui tautan kontak studio.',
    ],
  },
];

export const OTHER_ARTICLES: ArticleItem[] = [];
