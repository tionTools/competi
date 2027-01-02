import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import pluginBetterTailwind from 'eslint-plugin-better-tailwindcss'
import skipFormatting from 'eslint-config-prettier/flat'

// To allow more languages other than `ts` in `.vue` files, uncomment the following lines:
// import { configureVueProject } from '@vue/eslint-config-typescript'
// configureVueProject({ scriptLangs: ['ts', 'tsx'] })
// More info at https://github.com/vuejs/eslint-config-typescript/#advanced-setup

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },

  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/storybook-static/**', 'src/types/shared/**']),

  ...pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  skipFormatting,

  {
    name: 'app/tailwind',
    files: ['src/**/*.{vue,ts}'],
    plugins: { 'better-tailwindcss': pluginBetterTailwind },
    settings: { 'better-tailwindcss': { entryPoint: 'src/global.css' } },
    rules: { 'better-tailwindcss/enforce-canonical-classes': 'error' },
  },

  {
    name: 'app/layer-ui',
    files: ['src/components/ui/**/*.{ts,vue}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/(?!components/(ui|icons)(/|$)|lib(/|$)|assets(/|$))',
              message:
                'components/ui is presentation-only: import from @/components/ui, @/components/icons, @/lib and @/assets only.',
            },
            {
              regex: '^(\\.\\./){2,}',
              message: 'Import other components/ui folders through their barrel (@/components/ui/<name>).',
            },
            {
              group: ['pinia', 'socket.io-client'],
              message: 'components/ui is presentation-only: data, sockets and stores belong outside it.',
            },
          ],
        },
      ],
    },
  },

  {
    name: 'app/layer-lib',
    files: ['src/lib/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/(?!lib(/|$))',
              message: 'lib is app-independent: import only libraries and @/lib.',
            },
            {
              regex: '^\\.\\./',
              message: 'Import from lib as @/lib/…, not ../.',
            },
          ],
        },
      ],
    },
  },

  {
    // shadcn-vue kit components are single words (Button, Input, Dialog).
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
)
