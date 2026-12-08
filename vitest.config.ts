import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      // a interface (.tsx) fica fora da cobertura; o mesmo vale em sonar-project.properties
      include: ["src/**/*.ts"],
      exclude: ["**/*.test.ts", "src/test/**"],
    },
  },
});
