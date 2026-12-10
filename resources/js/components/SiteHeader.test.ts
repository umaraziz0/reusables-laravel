import { settle } from '@ui-sdk/core/testing';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import SiteHeader from '@/components/SiteHeader.vue';

// oxlint-disable-next-line landmines/no-test-doubles -- The real usePage needs a booted Inertia app; the header under test stays real.
vi.mock('@inertiajs/vue3', async (importOriginal) => ({
  // oxlint-disable-next-line typescript/consistent-type-imports -- Vitest's importOriginal needs the module type; a namespace import trips import/no-namespace.
  ...(await importOriginal<typeof import('@inertiajs/vue3')>()),
  usePage: () => ({ url: '/', props: {} }),
}));

enableAutoUnmount(afterEach);

beforeEach(() => {
  vi.stubEnv('VITE_APP_NAME', 'Acme');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const mountHeader = (props: { sticky?: boolean } = {}) =>
  mount(SiteHeader, {
    props,
    slots: {
      actions: '<button type="button">Get started</button>',
    },
    attachTo: document.body,
  });

describe('SiteHeader', () => {
  it('renders the logo, the site navigation, and the actions', () => {
    const wrapper = mountHeader();
    const nav = wrapper.get('[data-slot="site-header-nav"]');
    const logo = wrapper.get('[data-slot="site-header-logo"] a');

    expect(logo.attributes('href')).toBe('/');
    expect(logo.attributes('aria-label')).toBe('Acme');
    expect(logo.find('svg').exists()).toBe(true);

    expect(
      nav.get('nav[data-slot="navigation-menu"]').attributes('aria-label'),
    ).toBe('Primary');

    expect(
      nav
        .findAll('[data-slot="navigation-menu-trigger"]')
        .map((trigger) => trigger.text()),
    ).toEqual(['Products', 'Resources']);

    expect(nav.get('a[href="#pricing"]').text()).toBe('Pricing');

    expect(wrapper.get('[data-slot="site-header-actions"]').text()).toBe(
      'Get started',
    );
  });

  it('opens a group panel with its links on desktop', async () => {
    const wrapper = mountHeader();

    const trigger = wrapper.get(
      '[data-slot="site-header-nav"] [data-slot="navigation-menu-trigger"]',
    );

    await trigger.trigger('click');

    await settle();

    const panel = document.querySelector(
      '[data-slot="navigation-menu-content"]',
    );

    expect(
      [...(panel?.querySelectorAll('a') ?? [])].map((link) =>
        link.getAttribute('href'),
      ),
    ).toEqual(['#analytics', '#billing', '#reports', '#integrations']);

    expect(panel?.textContent).toContain('See how people use your app.');
  });

  it('lists group links under their title in the mobile menu', async () => {
    const wrapper = mountHeader();

    await wrapper.get('[data-slot="site-header-menu"] button').trigger('click');

    await settle();

    const mobileNav = document.querySelector(
      '[data-slot="site-header-mobile-nav"]',
    );

    expect(
      [...(mobileNav?.children ?? [])].map((child) =>
        child.textContent?.trim(),
      ),
    ).toEqual([
      'Products',
      'Analytics',
      'Billing',
      'Reports',
      'Integrations',
      'Resources',
      'Documentation',
      'Changelog',
      'Pricing',
    ]);
  });

  it('leaves out the actions when none are given', () => {
    const wrapper = mount(SiteHeader, { attachTo: document.body });

    expect(wrapper.find('[data-slot="site-header-actions"]').exists()).toBe(
      false,
    );
  });

  it('sticks only when sticky is set', () => {
    const resting = mountHeader();
    const stuck = mountHeader({ sticky: true });

    expect(resting.get('[data-slot="site-header"]').classes()).not.toContain(
      'sticky',
    );

    expect(
      resting.get('[data-slot="site-header"]').attributes('data-sticky'),
    ).toBeUndefined();

    const header = stuck.get('[data-slot="site-header"]');

    expect(header.classes()).toContain('sticky');
    expect(header.classes()).toContain('top-0');
    expect(header.attributes('data-sticky')).toBe('');
  });

  it('opens the mobile menu from the hamburger and closes it with Escape', async () => {
    const wrapper = mountHeader();
    const menu = wrapper.get('[data-slot="site-header-menu"] button');

    expect(menu.attributes('aria-label')).toBe('Open menu');
    expect(menu.attributes('aria-haspopup')).toBe('dialog');
    expect(menu.attributes('aria-expanded')).toBeUndefined();
    expect(menu.attributes('aria-controls')).toBeUndefined();

    await menu.trigger('click');

    await settle();

    const panel = document.getElementById(
      menu.attributes('aria-controls') ?? '',
    );

    const label = document.getElementById(
      panel?.getAttribute('aria-labelledby') ?? '',
    );

    expect(panel?.getAttribute('role')).toBe('dialog');
    expect(panel?.getAttribute('aria-modal')).toBe('true');
    expect(label?.textContent).toBe('Menu');

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );

    await settle();

    expect(document.activeElement).toBe(menu.element);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('renders the menu trigger as a button', () => {
    const wrapper = mountHeader();
    const menu = wrapper.get('[data-slot="site-header-menu"] button');

    expect(menu.element.tagName).toBe('BUTTON');
    expect(menu.attributes('type')).toBe('button');
  });
});
