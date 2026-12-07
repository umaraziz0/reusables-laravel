/**
 * Components that render a list (a `v-for` over data, not over `$slots` or a
 * fixed number) can get slow as that data grows. `perf.manifest.test.ts`
 * finds them and fails on any that has no entry here, so a new list
 * component forces the choice in its pull request: add a `*.perf.test.ts`
 * next to it, or exempt it with a reason. Other components may be listed as
 * `perf-tested` too. See docs/adr/0002-component-performance-proxies.md.
 *
 * Keys are `.vue` paths relative to this folder. A `perf-tested` key needs
 * a test with the same name, `X.vue` → `X.perf.test.ts`.
 */
export type PerfEntry = 'perf-tested' | { exempt: string };

const NAV_LINKS = { exempt: 'a short, fixed list of navigation links' };

export const componentPerf = {
  'AlertError.vue': { exempt: 'a few validation messages at most' },
  'AppHeader.vue': NAV_LINKS,
  'AppearanceTabs.vue': { exempt: 'three fixed appearance tabs' },
  'Breadcrumbs.vue': { exempt: 'one link per page level' },
  'ManagePasskeys.vue': { exempt: 'a user registers only a few passkeys' },
  'NavFooter.vue': NAV_LINKS,
  'NavMain.vue': NAV_LINKS,
  'TwoFactorRecoveryCodes.vue': { exempt: 'Fortify issues eight codes' },

  'form/PhoneNumberField.vue': {
    exempt:
      '242 countries, rendered only while the list is open; virtualize like SearchSelectField if it grows',
  },
  'form/RadioField.vue': { exempt: 'radio groups hold a few choices' },
  'form/SearchSelectField.vue': 'perf-tested',
  'form/SearchSelectOptions.vue': {
    exempt: 'covered by SearchSelectField.perf.test.ts',
  },
  'form/SelectField.vue': {
    exempt:
      'options render only while open; use SearchSelectField for long lists',
  },

  'ui/sidebar/Sidebar.vue': 'perf-tested',
} satisfies Record<string, PerfEntry>;
