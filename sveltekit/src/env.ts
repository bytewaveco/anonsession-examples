import { defineEnvVars } from "@sveltejs/kit/env";

export const variables = defineEnvVars({
  PUBLIC_ANONSESSION_PK: { public: true },
  PUBLIC_ANONSESSION_URL: { public: true },
  ANONSESSION_PROJECT_ID: {},
  ANONSESSION_SECRET_KEY: {},
  ANONSESSION_WEBHOOK_SECRET: {},
});
