import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // Auth tokens must go through src/lib/tokenStorage so refresh, cross-tab
      // sync, and storage failures are handled in one place.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.object.name='localStorage'][callee.property.name=/^(getItem|setItem|removeItem)$/][arguments.0.value=/^(accessToken|refreshToken)$/]",
          message:
            'Use tokenStorage from @/lib/tokenStorage instead of localStorage for auth tokens.',
        },
      ],
    },
  },
  {
    // tokenStorage itself is the one place allowed to touch localStorage for tokens.
    files: ['src/lib/tokenStorage.ts'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
])
