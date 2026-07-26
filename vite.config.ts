import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  // Servi depuis https://rpoiseau.github.io/career-basket/ (GitHub Pages) : les assets
  // doivent être résolus depuis ce sous-chemin plutôt que la racine du domaine.
  base: '/career-basket/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
