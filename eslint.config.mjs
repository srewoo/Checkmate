// Lint config (ESLint flat config). `.mjs` so `npm run build`'s *.js copy doesn't ship it.
import js from '@eslint/js';
import globals from 'globals';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  { ignores: ['vendor/', 'dist/', 'node_modules/', 'puzzles-data.js'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser, ...globals.worker, chrome: 'readonly' } },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      eqeqeq: ['error', 'always', { null: 'ignore' }], // `x == null` covers undefined too
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  { files: ['test/**/*.mjs', 'e2e/**/*.mjs', '*.config.mjs'], languageOptions: { sourceType: 'module', globals: { ...globals.node } } },
  { files: ['e2e/**/*.mjs'], languageOptions: { globals: { ...globals.browser } } }, // page.evaluate callbacks run in the page
]);
