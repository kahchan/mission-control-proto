import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const page = (path: string) => resolve(import.meta.dirname, path)

export default defineConfig({
  // Relative, so the build works under any GitHub Pages repo name.
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': page('src') } },
  build: {
    rolldownOptions: {
      input: {
        index: page('index.html'),
        friend: page('friend/index.html'),
        guest: page('guest/index.html'),
        host: page('host/index.html'),
      },
    },
  },
})
