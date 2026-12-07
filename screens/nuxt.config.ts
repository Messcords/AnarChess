// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/test-utils/module'],

  // « Cour renversée » design: color tokens, page basics and Google fonts.
  css: ['~/assets/css/tokens.css', '~/assets/css/base.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'AnarChess',
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,700&family=Grenze+Gotisch:wght@600;800&family=JetBrains+Mono:wght@400;600&display=swap',
        },
      ],
    },
  },

  // Configuration pour ton API Python (accessible via useRuntimeConfig().public.apiBase)
  runtimeConfig: {
    public: {
      apiBase: 'http://127.0.0.1:8000',
    },
  },

  // Rendu hybride : SEO activé par défaut, mode SPA fluide pour le plateau de jeu
  routeRules: {
    '/boards/**': { ssr: false },
  },
})