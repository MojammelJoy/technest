import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

/* tsconfigPaths() reads the SAME "paths" map from tsconfig.json that
   tsc-alias uses for the production build — one source of truth for
   aliases instead of a second hand-maintained copy here. */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: ["src/**/*.ts"],
      exclude: [
        "src/server.ts",
        "src/types/**",
        /* Side-effecting module-load-time config, exercised implicitly by
           every other test importing the app — not worth mocking process.env
           permutations just to hit lines that never branch on real input. */
        "src/config/env.ts",
        "src/config/logger.ts",
        "src/lib/prisma.ts",
        "src/lib/inngestClient.ts",
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
});
