import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "happy-dom",
    include: ["./src/**/*.test.ts", "./src/**/*.test.tsx"],
    globals: true,
    setupFiles: ["./src/__tests__/setup-env.ts"],
    env: {
      DATABASE_URL: `file://${path.resolve('./prisma/dev.db')}`,
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
