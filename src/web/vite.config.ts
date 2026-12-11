import vue from "@vitejs/plugin-vue";
import { loadEnv } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");

  return {
    plugins: [
      vue(),
      VitePWA({
        registerType: "prompt",
        injectRegister: null,
        includeAssets: ["icons/apple-touch-icon.png", "icons/icon.svg"],
        manifest: {
          id: "/",
          name: "HUST LOOP · 华科校园集市",
          short_name: "HUST LOOP",
          description: "查找华科校园内的出售与求购信息。",
          lang: "zh-CN",
          start_url: "/",
          scope: "/",
          display: "standalone",
          background_color: "#121212",
          theme_color: "#121212",
          icons: [
            { src: "/icons/pwa-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icons/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/icons/pwa-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html}"],
          navigateFallback: "/index.html",
          navigateFallbackDenylist: [/^\/api(?:\/|\?|$)/],
          cleanupOutdatedCaches: true,
        },
      }),
    ],
    server: {
      host: "127.0.0.1",
      proxy: {
        "/api": {
          target: env.API_PROXY_TARGET || "http://127.0.0.1:3000",
        },
      },
    },
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
      css: true,
    },
  };
});
