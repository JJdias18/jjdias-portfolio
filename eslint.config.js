// @ts-check
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Matches hex colours (#fff, #A3001C, bg-[#fff]) and rgb()/hsl() literals in strings.
const COLOR_LITERAL =
  '/(^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$)|(\\[#[0-9a-fA-F]{3,8}\\])|((rgba?|hsla?)\\()/';

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    '.wrangler',
    'playwright-report',
    'test-results',
    'docs/design-reference',
    'worker/worker-configuration.d.ts',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite(),
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    // Design tokens only: colours live in src/styles/theme.css.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `Literal[value=${COLOR_LITERAL}], TemplateElement[value.raw=${COLOR_LITERAL}]`,
          message: 'Use a design token (e.g. bg-surface, text-accent) instead of a colour literal.',
        },
      ],
    },
  },
  {
    files: ['*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
  },
  // Must stay last: turns off rules that conflict with Prettier.
  prettier,
]);
