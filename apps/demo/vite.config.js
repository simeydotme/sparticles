import { svelte } from "@sveltejs/vite-plugin-svelte";
import { Features } from "lightningcss";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [svelte()],
  server: {
    port: 5173,
  },
  css: {
    lightningcss: {
      // The minifier rewrites `backdrop-filter` to the webkit prefix and
      // drops the standard property. Current Chrome then applies no blur.
      exclude: Features.VendorPrefixes,
    },
  },
});
