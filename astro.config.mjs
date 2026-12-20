import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://abhizbankar.com",
  trailingSlash: "always",
  devToolbar: { enabled: false },
  // The stylesheet blocked the first paint for a round trip (Lighthouse: the hero text waited 2.5 s). Inline, it comes with the page.
  build: { inlineStylesheets: "always" },
  server: { host: "127.0.0.1", port: 8123 },
  // Scripts imported with ?url must stay files: Vite inlines small ones as data: URLs, which the CSP blocks.
  // cssTarget: Lightning CSS rewrites newer CSS (inset, logical shorthands and more) for older TV browsers.
  vite: { worker: { format: "es" }, build: { cssTarget: "chrome79", assetsInlineLimit: (file) => (file.endsWith(".js") ? false : undefined) } },
});
