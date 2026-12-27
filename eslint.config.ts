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

  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**', 'src/types/shared/**']),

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
              regex: '^@/(?!components/ui(/|$)|lib(/|$)|assets(/|$))',
              message:
                'components/ui is presentation-only: import from @/components/ui, @/lib and @/assets only.',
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
    name: 'app/layer-participant-ui',
    files: ['src/components/participant/ui/**/*.{ts,vue}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/(?!components/participant/ui(/|$)|lib(/|$)|assets(/|$))',
              message:
                'components/participant/ui is presentation-only: import from @/components/participant/ui, @/lib and @/assets only.',
            },
            {
              regex: '^(\\.\\./){2,}',
              message: 'Import other components/participant/ui folders through their barrel (@/components/participant/ui/<name>).',
            },
            {
              group: ['pinia', 'socket.io-client'],
              message: 'components/participant/ui is presentation-only: data, sockets and stores belong outside it.',
            },
          ],
        },
      ],
    },
  },

  {
    name: 'app/public-look',
    files: [
      'src/components/participant/*.{ts,vue}',
      'src/components/participant/common/**/*.{ts,vue}',
      'src/layouts/{Public,Participant}Layout.vue',
      'src/pages/{Home,NotFound,Participant}Page.vue',
    ],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/components/(ui|form|creator)(/|$)',
              message: "This is the creator's look: use @/components/participant/ui or …/common.",
            },
          ],
        },
      ],
    },
  },

  {
    name: 'app/creator-look',
    files: [
      'src/components/{common,creator,form}/**/*.{ts,vue}',
      'src/layouts/CreatorLayout.vue',
      'src/pages/CreatorPage.vue',
    ],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/components/participant(/|$)',
              message: "This is the participant's look: use @/components/ui, …/common or …/form.",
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
