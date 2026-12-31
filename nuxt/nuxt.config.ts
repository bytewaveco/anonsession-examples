export default defineNuxtConfig({
  compatibilityDate: "2026-01-01",
  devtools: { enabled: false },
  runtimeConfig: {
    // Automatically overridden by NUXT_ANONSESSION_* environment variables at runtime (server-only)
    anonsessionProjectId: "",
    anonsessionSecretKey: "",
    anonsessionWebhookSecret: "",
    anonsessionUrl: "https://api.anonsession.com",
    public: {
      // Automatically overridden by NUXT_PUBLIC_ANONSESSION_PK (safe in browser)
      anonsessionPk: "",
    },
  },
  app: {
    head: {
      title: "AnonSession Nuxt 4 Starter",
      meta: [
        { name: "description", content: "Try-before-signup guest drafts with progressive account upgrades on Nuxt 4." },
      ],
    },
  },
});
