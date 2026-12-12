export interface PhotoItem {
  id: string;
  title: string;
  location: string;
  imageUrl: string;
  category: 'Portrait' | 'Architecture' | 'Street' | 'Nature';
  date: string;
  exif: {
    camera: string;
    lens: string;
    iso: string;
    aperture: string;
    shutter: string;
    focalLength: string;
  };
}

export const PHOTOS: PhotoItem[] = [
  {
    id: 'photo-1',
    title: 'Silent Pagoda at First Light',
    location: 'Kyoto, Japan',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    category: 'Architecture',
    date: 'April 2025',
    exif: {
      camera: 'Leica M6',
      lens: 'Summicron 35mm f/2 ASPH',
      iso: '400 (Kodak Portra)',
      aperture: 'f/2.8',
      shutter: '1/125s',
      focalLength: '35mm',
    },
  },
  {
    id: 'photo-2',
    title: 'Rain Reflections in Shinjuku Alley',
    location: 'Tokyo, Japan',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
    category: 'Street',
    date: 'May 2025',
    exif: {
      camera: 'Fujifilm X-T5',
      lens: 'Fujinon XF 23mm f/1.4 R LM WR',
      iso: '800',
      aperture: 'f/1.4',
      shutter: '1/250s',
      focalLength: '23mm (35mm eq.)',
    },
  },
  {
    id: 'photo-3',
    title: 'Morning Sun Through Studio Blinds',
    location: 'Jakarta, Indonesia',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    category: 'Nature',
    date: 'October 2025',
    exif: {
      camera: 'Sony A7 IV',
      lens: 'FE 50mm f/1.2 GM',
      iso: '100',
      aperture: 'f/1.8',
      shutter: '1/1000s',
      focalLength: '50mm',
    },
  },
  {
    id: 'photo-4',
    title: 'Studio Portrait in Natural Shadow',
    location: 'Creative District Studio',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    category: 'Portrait',
    date: 'December 2025',
    exif: {
      camera: 'Leica SL2-S',
      lens: 'Apo-Summicron-SL 75mm f/2',
      iso: '200',
      aperture: 'f/2.0',
      shutter: '1/320s',
      focalLength: '75mm',
    },
  },
  {
    id: 'photo-5',
    title: 'Golden Gate Mist at Twilight',
    location: 'San Francisco, USA',
    imageUrl: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80',
    category: 'Architecture',
    date: 'September 2025',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 24-70mm f/2.8 GM II',
      iso: '100',
      aperture: 'f/8.0',
      shutter: '2.5s',
      focalLength: '35mm',
    },
  },
  {
    id: 'photo-6',
    title: 'Geometric Concrete Atrium Shadows',
    location: 'Modern Art Museum',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    category: 'Architecture',
    date: 'August 2025',
    exif: {
      camera: 'Hasselblad 907X',
      lens: 'XCD 45mm f/4 P',
      iso: '100',
      aperture: 'f/5.6',
      shutter: '1/60s',
      focalLength: '45mm',
    },
  },
];
