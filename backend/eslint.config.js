const js = require("@eslint/js");
const globals = require("globals");
const tsParser = require("@typescript-eslint/parser");
const tsPlugin = require("@typescript-eslint/eslint-plugin");

module.exports = [
  { ignores: ["dist", "node_modules", "generated"] },
  js.configs.recommended,
  {
    files: ["**/*.ts"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: globals.node,
      parser: tsParser,
      parserOptions: {
        project: "./tsconfig.json",
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      /* Node 18+ has global Request/Response (native fetch API), which
         collides with express's own Request/Response types on every
         route file. TypeScript's compiler already catches genuine
         redeclaration errors, so this rule adds noise without value here. */
      "no-redeclare": "off",
      "@typescript-eslint/no-redeclare": "off",
      /* no-undef has no concept of TypeScript's ambient global
         namespaces (Express.Multer.File, NodeJS.Timeout, ...) and flags
         every reference to one as an undefined variable. tsc already
         catches genuinely undefined identifiers with full type
         awareness, so this rule is pure noise in a TS project. */
      "no-undef": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  {
    /* Config files run directly under Node, outside the TS project */
    files: ["*.config.js", "eslint.config.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: globals.node,
    },
  },
];
