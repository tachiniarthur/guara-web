import { readdirSync } from "node:fs";

import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";

/** Camadas: compartilhado → features → app. Cada uma só importa de si mesma e das de baixo. */
const SHARED_LAYERS = ["components", "hooks", "lib", "stores", "types"].map(
  (folder) => `src/${folder}/**/*.{ts,tsx}`,
);
const features = readdirSync("src/features", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const forbidImports = (group, message) => ({
  "no-restricted-imports": ["error", { patterns: [{ group, message }] }],
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
  {
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: 'ImportDeclaration[source.value="zod"] > ImportSpecifier',
          message:
            '`import { z }` leva as traduções do zod (~60 KB) para as telas: use `import * as z from "zod"`.',
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-floating-promises": [
        "error",
        // O `act` devolve uma promessa só quando recebe uma função assíncrona.
        { allowForKnownSafeCalls: [{ from: "package", name: "act", package: "react" }] },
      ],
    },
  },
  {
    files: SHARED_LAYERS,
    rules: forbidImports(
      ["@/features/*", "@/app/*"],
      "O código compartilhado não conhece as funcionalidades nem as rotas.",
    ),
  },
  ...features.map((feature) => ({
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    // Os testes de tela montam a rota inteira.
    ignores: ["**/*.test.{ts,tsx}"],
    rules: forbidImports(
      ["@/features/*", "@/app/*"],
      "Uma funcionalidade não importa de outra nem das rotas: componha em app/ ou mova o que é comum.",
    ),
  })),
  prettier,
]);
