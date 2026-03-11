import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["./app/assets/css/main.css"],

  vite: {
    plugins: [tailwindcss()],
  },

  imports: {
    dirs: ["composables/**"],
  },

  runtimeConfig: {
    // Server-only (never exposed to client)
    paydConnect: {
      baseUrl: process.env.PAYD_CONNECT_BASE_URL || "http://localhost:8000/v1",
      apiUsername: process.env.PAYD_CONNECT_API_USERNAME || "",
      apiPassword: process.env.PAYD_CONNECT_API_PASSWORD || "",
    },
  },
});
