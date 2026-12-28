import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://papica777-eng.github.io',
  base: '/amira-perfumes-maison',
  outDir: './docs',
  output: 'static',
  integrations: [svelte(), sitemap()],
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
        },
      },
    },
  },
});
