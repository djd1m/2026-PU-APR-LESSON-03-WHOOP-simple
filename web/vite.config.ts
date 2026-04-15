import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "AI Wellness Companion",
        short_name: "Wellness",
        description: "Anti-burnout tracker and AI coach",
        lang: "ru",
        theme_color: "#0f1113",
        background_color: "#0f1113",
        display: "standalone",
        start_url: "/",
        icons: [],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
    proxy: { "/api": "http://localhost:4000" },
  },
});
