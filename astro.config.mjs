import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://abhizbankar.com",
  trailingSlash: "always",
  devToolbar: { enabled: false },
  server: { host: "127.0.0.1", port: 8123 },
});
