/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/vue" />

interface ImportMetaEnv {
  readonly VITE_API_MODE?: "demo" | "http";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
