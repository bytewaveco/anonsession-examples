// @ts-check
import node from "@astrojs/node";
import { defineConfig, envField } from "astro/config";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  env: {
    schema: {
      PUBLIC_ANONSESSION_PK: envField.string({ context: "client", access: "public" }),
      PUBLIC_ANONSESSION_URL: envField.string({
        context: "client",
        access: "public",
        default: "https://api.anonsession.com",
      }),
      ANONSESSION_PROJECT_ID: envField.string({ context: "server", access: "secret" }),
      ANONSESSION_SECRET_KEY: envField.string({ context: "server", access: "secret" }),
      ANONSESSION_WEBHOOK_SECRET: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
});
