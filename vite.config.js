import { copyFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/PGI-Hair/' : '/',
  plugins: [
    react(),
    {
      name: 'github-pages-spa-fallback',
      apply: 'build',
      closeBundle() {
        copyFileSync(new URL('./dist/index.html', import.meta.url), new URL('./dist/404.html', import.meta.url))
      },
    },
  ],
}))
