/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background, 0 0% 100%))',
        foreground: 'hsl(var(--foreground, 240 10% 3.9%))',
        primary: {
          DEFAULT: 'hsl(var(--primary, 0 0% 9%))',
          foreground: 'hsl(var(--primary-foreground, 0 0% 98%))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary, 240 4.8% 95.9%))',
          foreground: 'hsl(var(--secondary-foreground, 240 5.9% 10%))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted, 240 4.8% 95.9%))',
          foreground: 'hsl(var(--muted-foreground, 240 3.8% 46.1%))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive, 0 84.2% 60.2%))',
          foreground: 'hsl(var(--destructive-foreground, 0 0% 98%))',
        },
        border: 'hsl(var(--border, 240 5.9% 90%))',
        input: 'hsl(var(--input, 240 5.9% 90%))',
        ring: 'hsl(var(--ring, 240 5.9% 10%))',
        nothing: {
          bg: '#161718',
          charcoal: '#1A1B1C',
          dark: '#111111',
          surface: '#E0E0E0',
          white: '#FFFFFF',
          border: '#2E2E2E',
          red: '#E8212B',
          gray: '#2B2D2F',
          muted: '#8E9094',
        },
        accent: {
          DEFAULT: '#E8212B',
          hover: '#FF333D',
          light: '#FF6B72',
          dark: '#B01018',
        },
        surface: {
          dark: '#111111',
          card: '#1A1B1C',
          'card-alt': '#26272A',
          container: '#2A2B2D',
          light: '#E0E0E0',
          'card-light': '#FFFFFF',
        },
      },
      borderRadius: {
        'pill': '9999px',
        'card': '15px',
        'widget': '15px',
        'window': '15px',
      },
      fontFamily: {
        dot: ['"Doto"', '"Silkscreen"', 'monospace'],
        silkscreen: ['"Silkscreen"', 'monospace'],
        mono: ['"Space Mono"', 'monospace'],
        sans: ['"Inter"', '"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"DM Serif Display"', '"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'nothing-widget': '0 8px 24px rgba(0, 0, 0, 0.25)',
        'nothing-pill': '0 4px 16px rgba(0, 0, 0, 0.3)',
        'nothing-phone': '0 30px 80px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
}
