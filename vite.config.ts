import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'next/link': fileURLToPath(new URL('./src/lib/next-link.tsx', import.meta.url)),
      '@radix-ui/react-slot': fileURLToPath(new URL('./src/lib/slot.tsx', import.meta.url)),
      'class-variance-authority': fileURLToPath(new URL('./src/lib/cva.ts', import.meta.url)),
      '@radix-ui/react-toggle': fileURLToPath(new URL('./src/lib/toggle-primitive.tsx', import.meta.url)),
    },
  },
})
