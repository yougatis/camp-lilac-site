import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.camp-lilac.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      // No lastmod: a build timestamp on every URL teaches Google to ignore the field. (Add a per-page value from git if needed.)
      filter: (page) => !/\/(thank-you|grazie|merci|danke|gracias|spasibo|pay|payment-|mikumi-deals|luxury-safari-uk|3-day-safari-uk|team\/)/.test(page) // ad landing pages are noindex
        // the luxury safari is hidden for now (LX_HIDDEN in src/data/luxury-safari.ts, Gatis 2 Jan 2027): take these back out when it returns
        && !/\/(luxury-safari|safari-di-lusso|safari-de-luxe|luxus-safari|safari-de-lujo|safari-lyuks)$/.test(page),
    }),
  ],
});
