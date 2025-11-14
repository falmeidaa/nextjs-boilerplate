import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";
import prettierPlugin from "eslint-plugin-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettierConfig,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    "**/*.config.js",
    "**/*.config.mjs",
  ]),
  {
    plugins: {
      "simple-import-sort": simpleImportSort,
      "prettier": prettierPlugin,
    },
    rules: {
      // Prettier
      "prettier/prettier": "warn",
      
      // TypeScript
      "@typescript-eslint/no-namespace": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { 
        "argsIgnorePattern": "^_",
        "varsIgnorePattern": "^_"
      }],
      "@typescript-eslint/no-explicit-any": "warn",
      
      // React
      "react/no-unescaped-entities": "off",
      "react-hooks/exhaustive-deps": "warn",
      
      // General
      "prefer-const": "warn",
      "no-console": ["warn", { "allow": ["warn", "error"] }],
      "no-multiple-empty-lines": ["warn", { "max": 1, "maxEOF": 0, "maxBOF": 0 }],
      "no-trailing-spaces": "warn",
      "eol-last": ["warn", "always"],
      
      // Import sorting rules
      "simple-import-sort/imports": ["warn", {
        "groups": [
          // Node.js builtins
          ["^node:"],
          // React and Next.js
          ["^react", "^next"],
          // External packages
          ["^@?\\w"],
          // Internal packages - Core
          ["^@core"],
          // Internal packages - Features
          ["^@/src"],
          // Alias imports
          ["^@/"],
          // Parent imports
          ["^\\.\\."],
          // Sibling imports
          ["^\\."],
          // Style imports
          ["^.+\\.s?css$"],
        ],
      }],
      "simple-import-sort/exports": "warn",
    },
  },
]);

export default eslintConfig;
