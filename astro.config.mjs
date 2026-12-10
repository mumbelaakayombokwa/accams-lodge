import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  output: 'static',
  adapter: cloudflare(),
  // Authentication sessions live in the Render/Postgres API, not Astro's store.
  session: { driver: 'memory' },
});
