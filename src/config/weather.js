/**
 * Nothing OS Weather & Location Configuration
 * Default city: Jakarta, Indonesia
 */

export const defaultWeatherConfig = {
  city: 'Jakarta',
  region: 'DKI Jakarta',
  country: 'Indonesia',
  latitude: -6.2088,
  longitude: 106.8456,
  timezone: 'Asia/Jakarta',
};

/**
 * WMO Weather interpretation codes (WW) in Indonesian
 */
export const weatherCodeMap = {
  0: { label: 'Cerah', icon: 'Sun' },
  1: { label: 'Cerah berawan', icon: 'CloudSun' },
  2: { label: 'Sebagian berawan', icon: 'CloudSun' },
  3: { label: 'Berawan', icon: 'Cloud' },
  45: { label: 'Berkabut', icon: 'CloudFog' },
  48: { label: 'Kabut tebal', icon: 'CloudFog' },
  51: { label: 'Gerimis ringan', icon: 'CloudDrizzle' },
  53: { label: 'Gerimis sedang', icon: 'CloudDrizzle' },
  55: { label: 'Gerimis lebat', icon: 'CloudDrizzle' },
  61: { label: 'Hujan ringan', icon: 'CloudRain' },
  63: { label: 'Hujan sedang', icon: 'CloudRain' },
  65: { label: 'Hujan lebat', icon: 'CloudRain' },
  71: { label: 'Salju ringan', icon: 'Snowflake' },
  73: { label: 'Salju sedang', icon: 'Snowflake' },
  75: { label: 'Salju lebat', icon: 'Snowflake' },
  80: { label: 'Hujan lokal ringan', icon: 'CloudRain' },
  81: { label: 'Hujan lokal sedang', icon: 'CloudRain' },
  82: { label: 'Hujan lokal deras', icon: 'CloudRain' },
  95: { label: 'Badai petir', icon: 'CloudLightning' },
  96: { label: 'Badai petir es', icon: 'CloudLightning' },
  99: { label: 'Badai petir lebat', icon: 'CloudLightning' },
};

export default defaultWeatherConfig;
