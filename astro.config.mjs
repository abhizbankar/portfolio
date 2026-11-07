import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://abhizbankar.com",
  trailingSlash: "always",
  devToolbar: { enabled: false },
  server: { host: "127.0.0.1", port: 8123 },
  // Scripts imported with ?url must stay files: Vite inlines small ones as data: URLs, which the CSP blocks.
  vite: { build: { assetsInlineLimit: (file) => (file.endsWith(".js") ? false : undefined) } },
});
