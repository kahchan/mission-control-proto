import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// Spacing scale: 4, 8, 16, 24, 32, 48, 64.
const offScale = String.raw`(^|[\s:])(?!pb-safe(\s|$))-?(gap-([xy]-)?(?![xy]-)|space-[xy]-|p[xytrblse]?-)(?!(0|1|2|4|6|8|12|16|px)(\s|$))\S`
const margin = String.raw`(^|[\s:])-?m[xytrblse]?-(?!auto(\s|$))\S`
const spacing = (pattern, message) =>
  ['Literal[value', 'TemplateElement[value.raw'].map((node) => ({
    selector: `${node}=/${pattern}/]`,
    message,
  }))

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
    languageOptions: { globals: globals.browser },
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...spacing(offScale, 'Spacing is off the scale. See docs/ui-principles.md, section 2.'),
        ...spacing(margin, 'No margins. The parent sets the gap.'),
      ],
    },
  },
])
