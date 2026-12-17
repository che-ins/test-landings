import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";
import importPlugin from "eslint-plugin-import";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import sonarjs from "eslint-plugin-sonarjs";

const FSD_UPWARD_IMPORT_MESSAGE =
  'FSD: слой "${file.type}" не может импортировать вышележащий слой "${dependency.type}". Разрешено только вниз: app → widgets → features → entities → shared.';

const FSD_PATH_GROUPS = [
  { pattern: "@/app/**", group: "internal", position: "after" },
  { pattern: "@/widgets/**", group: "internal", position: "after" },
  { pattern: "@/features/**", group: "internal", position: "after" },
  { pattern: "@/entities/**", group: "internal", position: "after" },
  { pattern: "@/shared/**", group: "internal", position: "after" },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{js,jsx,ts,tsx}", "tests/**/*.{js,jsx,ts,tsx}"],
    plugins: {
      boundaries,
      import: importPlugin,
      sonarjs,
    },
    settings: {
      react: { version: "detect" },
      "boundaries/include": ["src/**/*.{ts,tsx}"],
      "boundaries/elements": [
        { type: "app", pattern: "src/app/**" },
        { type: "widgets", pattern: "src/widgets/*" },
        { type: "features", pattern: "src/features/*" },
        { type: "entities", pattern: "src/entities/*" },
        { type: "shared", pattern: "src/shared/**" },
      ],
      "import/resolver": {
        typescript: true,
        node: {
          extensions: [".js", ".jsx", ".ts", ".tsx"],
        },
      },
    },
    // react/hooks/a11y plugins уже подключены через eslint-config-next —
    // только усиливаем rules (повторный plugins: { react } ломает flat config).
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat["jsx-runtime"].rules,
      ...reactHooks.configs.flat["recommended-latest"].rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      // Next App Router / React 17+ JSX transform — import React не нужен.
      "react/react-in-jsx-scope": "off",
      // PropTypes не используем — TypeScript.
      "react/prop-types": "off",

      // Как casco-front: complexity / depth / params / size + sonarjs.
      complexity: ["error", 15],
      "max-depth": ["error", 4],
      "max-params": ["error", 4],
      "max-lines-per-function": [
        "error",
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
      "sonarjs/cognitive-complexity": ["error", 15],
      "sonarjs/no-duplicate-string": ["error", { threshold: 5 }],
      "sonarjs/no-identical-functions": "error",
      "sonarjs/no-collapsible-if": "error",

      "padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "if", next: "*" },
        { blankLine: "always", prev: "*", next: "if" },
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: "block-like", next: "*" },
        { blankLine: "always", prev: "*", next: "block-like" },
      ],

      "import/newline-after-import": "error",
      "import/no-duplicates": "error",
      "import/order": [
        "error",
        {
          "newlines-between": "always",
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
          ],
          pathGroupsExcludedImportTypes: ["builtin"],
          pathGroups: FSD_PATH_GROUPS,
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],

      "boundaries/element-types": [
        "error",
        {
          default: "allow",
          rules: [
            {
              from: "shared",
              disallow: ["app", "widgets", "features", "entities"],
              message: FSD_UPWARD_IMPORT_MESSAGE,
            },
            {
              from: "entities",
              disallow: ["app", "widgets", "features"],
              message: FSD_UPWARD_IMPORT_MESSAGE,
            },
            {
              from: "features",
              disallow: ["app", "widgets"],
              message: FSD_UPWARD_IMPORT_MESSAGE,
            },
            {
              from: "widgets",
              disallow: ["app"],
              message: FSD_UPWARD_IMPORT_MESSAGE,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    rules: {
      // Тесты вне FSD-слоёв src — boundaries не применяем (как casco-front).
      "boundaries/element-types": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
