import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["variants/**", "**/dist/**", "**/build/**", "**/coverage/**", "**/generated/**"]),
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    // Existing tooling may still require a JavaScript entry point.
    files: ["**/*.{js,mjs,cjs}"],
    extends: [js.configs.recommended],
  },
);
