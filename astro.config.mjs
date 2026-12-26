import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

// Sitio estático: la única lógica de servidor es la Netlify Function
// netlify/functions/banner.mjs (proxy al backend con la API key).
export default defineConfig({
   output: 'static',
   integrations: [tailwind({ applyBaseStyles: false })],
   server: { port: 7002 },
});
