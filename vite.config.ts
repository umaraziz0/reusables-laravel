import { setDefaultResultOrder } from 'node:dns';

import cloudflare from '@cloudflare/oxlint-config/vite-plus';
import inertia from '@inertiajs/vite';
import landminesRecommended from '@interfere/landmines/configs/recommended.json' with { type: 'json' };
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import { vize } from '@vizejs/vite-plugin';
import { vitePlusConfig } from '@vizejs/vite-plugin/vite-plus';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig, lazyPlugins, loadEnv } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

// Vitest starts Vite in serve mode, which laravel-vite-plugin refuses to do
// when CI is set. Component tests don't serve assets, so skip that check.
if (process.env.VITEST) {
  process.env.LARAVEL_BYPASS_ENV_CHECK = '1';
}

// Resolve `localhost` to 127.0.0.1, so without a Herd certificate the hot file
// holds an IPv4 address the CSP can name. With one, the plugin serves Vite on
// the secured site's host.
setDefaultResultOrder('ipv4first');

const env = loadEnv('', process.cwd(), '');

/**
 * Mirrors `app.component_previews` in config/app.php: component preview pages
 * are bundled everywhere except production.
 */
const isComponentPreviewsEnabled =
  (env.APP_ENV ?? 'production') !== 'production';

/**
 * Enables landmines' `recommended` rules (its correctness and suspicious
 * categories). The JSON import widens severities to `string`, so the rule
 * names are read from it and set to `error` here.
 */
const landminesRules = Object.fromEntries(
  Object.keys(landminesRecommended.rules).map((rule) => [
    rule,
    'error' as const,
  ]),
);

/**
 * Turns off the preset's React and JSX rules. This app has no JSX, and the
 * React compiler rules misread Vue composables as React hooks.
 */
const disabledReactRules = Object.fromEntries(
  Object.keys(cloudflare.rules ?? {})
    .filter((rule) => /^(react|jsx-a11y)\//.test(rule))
    .map((rule) => [rule, 'off' as const]),
);

/**
 * Vize's Vite+ integration adds its native Vue linter (run by
 * `vize-vp-task lint`) and turns off the Oxlint `vue/*` rules it overlaps.
 * The compiler stays in `lazyPlugins` below.
 *
 * - `fmt: false` keeps `.vue` formatting with Oxfmt, which sorts Tailwind
 *   classes and imports.
 * - `check: false` keeps Vize's packaged checker (`vize check`) out of its
 *   tasks, including `lint` with `lint.vue.typecheck`. It reports errors
 *   from `node_modules` sources, so `types:check` runs tsrs with the Vize
 *   content mapper instead.
 */
const vizeIntegration = { fmt: false, check: false } as const;

/**
 * Tests of plain logic that touches no DOM. They run in Node; every other
 * test runs in a real Chromium through Vitest browser mode.
 */
const nodeTests = [
  'resources/js/lib/**/*.test.ts',
  'resources/js/components/ui/chart/build*.test.ts',
];

export default defineConfig(
  await vitePlusConfig(
    {
      compiler: false,
      define: {
        __COMPONENT_PREVIEWS__: JSON.stringify(isComponentPreviewsEnabled),
      },
      plugins: lazyPlugins(() => [
        laravel({
          input: ['resources/css/app.css', 'resources/js/app.ts'],
          refresh: true,
          fonts: [
            bunny('Instrument Sans', {
              weights: [400, 500, 600],
              // Preload only the body weight; 500 and 600 load on first use.
              preload: [{ weight: 400 }],
            }),
          ],
        }),
        // Component tests render no Inertia pages, so skip the SSR dev server
        // and its module-graph warm-up.
        inertia(process.env.VITEST ? { ssr: false } : {}),
        tailwindcss(),
        vize({
          template: {
            transformAssetUrls: {
              base: undefined,
              includeAbsolute: false,
            },
          },
        }),
        wayfinder({
          formVariants: true,
        }),
      ]),
      server: {
        // laravel-vite-plugin points asset URLs at its dev server, which it
        // never starts under Vitest. An empty origin keeps them relative, so
        // the browser-mode server serves them.
        origin: process.env.VITEST ? '' : undefined,
        watch: {
          ignored: [
            '**/.ai/**',
            '**/.agents/**',
            '**/.claude/**',
            '**/.cursor/**',
            '**/.junie/**',
            '**/vendor/**',
          ],
        },
      },
      lint: {
        extends: [cloudflare],
        env: cloudflare.env,
        ignorePatterns: [
          ...cloudflare.ignorePatterns,
          'vendor/**',
          'node_modules/**',
          'public/**',
          'bootstrap/ssr/**',
          'tailwind.config.js',
          'resources/js/actions/**',
          'resources/js/routes/**',
          'resources/js/wayfinder/**',
          'reports/**',
          '.agents/**',
          '.claude/**',
          '.codex/**',
          '.cursor/**',
          '.pi/**',
          '.ai/**',
        ],
        plugins: ['unicorn', 'typescript', 'oxc', 'vue'],
        jsPlugins: [
          {
            name: 'security',
            specifier: 'eslint-plugin-security',
          },
          {
            name: 'no-unsanitized',
            specifier: 'eslint-plugin-no-unsanitized',
          },
          {
            name: 'no-secrets',
            specifier: 'eslint-plugin-no-secrets',
          },
          {
            name: 'landmines',
            specifier: '@interfere/landmines',
          },
        ],
        vue: {
          preset: 'recommended',
          maxWarnings: 0,
          rules: {
            // Oxfmt owns attribute layout, and the starter kit keeps `props.x`.
            'vue/attribute-order': 'off',
            'script/define-props-destructuring': 'off',
            // Oxfmt picks attribute quotes, so values holding `"` stay single-quoted.
            'vue/html-quotes': 'off',
          },
        },
        categories: {
          correctness: 'error',
        },
        options: {
          denyWarnings: true,
          typeAware: true,
          typeCheck: true,
        },
        rules: {
          'security/detect-buffer-noassert': 'warn',
          'security/detect-child-process': 'warn',
          'security/detect-disable-mustache-escape': 'warn',
          'security/detect-eval-with-expression': 'warn',
          'security/detect-new-buffer': 'warn',
          'security/detect-no-csrf-before-method-override': 'warn',
          'security/detect-non-literal-fs-filename': 'warn',
          'security/detect-non-literal-regexp': 'warn',
          'security/detect-non-literal-require': 'warn',
          'security/detect-object-injection': 'off',
          'security/detect-possible-timing-attacks': 'warn',
          'security/detect-pseudoRandomBytes': 'warn',
          'security/detect-unsafe-regex': 'warn',
          'security/detect-bidi-characters': 'warn',
          'no-unsanitized/property': 'error',
          'no-unsanitized/method': 'error',
          ...landminesRules,
          'landmines/padding-between-statements': 'error',
          // Functions are `const` arrow functions, not declarations.
          'func-style': ['error', 'expression'],
          ...disabledReactRules,
          // Hex values here are code points, which read better ungrouped.
          'unicorn/numeric-separators-style': [
            'error',
            { hexadecimal: { onlyIfContainsSeparator: true } },
          ],
        },
        overrides: [
          {
            files: ['resources/js/**/*.vue'],
            rules: {
              // Vue compiler macros (defineProps, defineModel, ...) are not
              // globals; typeCheck already reports undefined names.
              'no-undef': 'off',
            },
          },
          {
            // Element attributes passed through `$attrs` and `render` slots
            // have no fixed shape.
            files: [
              'resources/js/types/global.d.ts',
              'resources/js/components/ui/**',
            ],
            rules: {
              'quality/no-unsafe-dictionary-type': 'off',
            },
          },
          {
            files: ['resources/js/**/*.{js,ts,vue}'],
            rules: {
              'no-secrets/no-secrets': 'error',
            },
          },
        ],
      },
      fmt: {
        printWidth: 80,
        tabWidth: 2,
        singleQuote: true,
        semi: true,
        singleAttributePerLine: false,
        htmlWhitespaceSensitivity: 'css',
        ignorePatterns: [
          '.github/**',
          'composer.json',
          'package.json',
          'pnpm-lock.yaml',
          'README.md',
          'CHANGELOG.md',
          'docs/**',
          'AGENTS.md',
          'CLAUDE.md',
          'boost.json',
          '.agents/**',
          '.claude/**',
          '.codex/**',
          '.cursor/**',
          '.pi/**',
          '.ai/**',
          'vendor/**',
          'node_modules/**',
          'public/**',
          'bootstrap/ssr/**',
          'tailwind.config.js',
          'resources/js/actions/**',
          'resources/js/routes/**',
          'resources/js/wayfinder/**',
          'resources/views/mail/**',
        ],
        sortTailwindcss: {
          functions: ['clsx', 'cn', 'cva'],
          stylesheet: 'resources/css/app.css',
        },
        sortImports: {
          groups: [
            'type',
            'builtin',
            'external',
            'internal',
            ['parent', 'sibling', 'index'],
            'style',
            'unknown',
          ],
          internalPattern: ['@/'],
          sortSideEffects: false,
        },
      },
      staged: {
        '**/*.{js,ts,vue,css,md,yml,yaml,json}': 'vp check --fix',
        '**/*.vue': 'vize-vp-task lint',
      },
      test: {
        setupFiles: ['resources/js/vitest.setup.ts'],
        projects: [
          {
            extends: true,
            test: {
              name: 'node',
              environment: 'node',
              include: nodeTests,
            },
          },
          {
            extends: true,
            test: {
              name: 'browser',
              include: ['resources/js/**/*.test.ts'],
              exclude: nodeTests,
              browser: {
                enabled: true,
                provider: playwright(),
                headless: true,
                instances: [{ browser: 'chromium' }],
                // The tests assume a desktop layout; the default viewport is
                // a 414px phone.
                viewport: { width: 1024, height: 768 },
                // The app marks test hooks with `data-test`.
                locators: { testIdAttribute: 'data-test' },
              },
            },
          },
        ],
      },
    },
    vizeIntegration,
  ),
);
