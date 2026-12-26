import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  // Match Next.js so component tests can render TSX.
  esbuild: { jsx: "automatic" },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
