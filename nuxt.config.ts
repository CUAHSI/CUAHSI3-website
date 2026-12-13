export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      titleTemplate: '%s · CUAHSI',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=Schibsted+Grotesk:wght@500;600;700;800&family=Hanken+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap' },
      ],
    },
  },

  // The site's address, for link previews (absolute og:image and og:url; issue 173) and the sitemap. The Netlify address
  // until cut-over (Jordan, 12 December 2026). Indexing stays off: robots.txt comes from assets/robots.txt.
  site: { url: 'https://cuahsi3-website.netlify.app', name: 'CUAHSI' },

  css: ['~/assets/css/global.css'],

  content: {
    highlight: { theme: 'github-light' },
  },

  sitemap: {
    strictNuxtContentPaths: true,
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/sitemap.xml'],
      failOnError: false,
    },
  },

  vite: {
    server: {
      hmr: { overlay: false },
    },
  },
})
