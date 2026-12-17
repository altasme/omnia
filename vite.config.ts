import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { imagetools } from "vite-imagetools";
import { defineConfig } from "vitest/config";
import { eligibleCatalog } from "./plugins/eligible-catalog.ts";

export default defineConfig({
  plugins: [react(), tailwindcss(), imagetools(), eligibleCatalog({ preview: process.env.VITE_PREVIEW === "1" })],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  ssgOptions: { script: "async", dirStyle: "nested", formatting: "none", mock: true },
  test: { include: ["tests/**/*.test.ts"] },
});
