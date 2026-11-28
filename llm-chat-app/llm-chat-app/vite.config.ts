import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [react(), cloudflare()],
  build: {
    rollupOptions: {
      onwarn(warning, defaultHandler) {
        const source = warning.id?.replaceAll("\\", "/") ?? "";

        // Rollup already removes these malformed PURE comments from Zod.
        // Keep other dependency warnings visible.
        if (
          warning.code === "INVALID_ANNOTATION" &&
          /\/node_modules\/zod\/v4\/core\/(util|regexes)\.js$/.test(source)
        ) {
          return;
        }

        defaultHandler(warning);
      },
      output: {
        manualChunks(id) {
          const moduleId = id.replaceAll("\\", "/");

          if (
            /\/node_modules\/(react|react-dom|scheduler)(\/|$)/.test(moduleId)
          ) {
            return "vendor-react";
          }
          if (
            /\/node_modules\/(agents|partysocket|partyserver|ai|@ai-sdk\/[^/]+|@cloudflare\/ai-chat)(\/|$)/.test(
              moduleId,
            )
          ) {
            return "vendor-chat";
          }
        },
      },
    },
  },
});
