import { resolve } from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    target: "es2022",
    rollupOptions: {
      input: {
        index: resolve(process.cwd(), "index.html"),
        werewolf_20players_longgame_fixed: resolve(
          process.cwd(),
          "werewolf_20players_longgame_fixed.html",
        ),
      },
    },
  },
});
