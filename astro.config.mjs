import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import directive from 'remark-directive';
import math from 'remark-math';
import katex from 'rehype-katex';
import { blogMarkup } from './scripts/blog-markup.mjs';

export default defineConfig({
  site: 'https://lbl-bm.github.io',
  base: '/lbl-bm',
  trailingSlash: 'always',
  integrations: [react(), sitemap()],
  markdown: { remarkPlugins: [directive, math, blogMarkup], rehypePlugins: [katex] },
});
