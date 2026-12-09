import { settle } from '@ui-sdk/core/testing';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import SiteHeader from './SiteHeader.vue';

enableAutoUnmount(afterEach);

const links = [
  { title: 'Product', href: '/product' },
  { title: 'Pricing', href: '/pricing', active: true },
  { title: 'Docs', href: '/docs' },
];

const groupedLinks = [
  {
    title: 'Products',
    links: [
      { title: 'Analytics', href: '/analytics', description: 'Usage.' },
      { title: 'Billing', href: '/billing', active: true },
    ],
  },
  { title: 'Docs', href: '/docs' },
];

const mountHeader = (props: Record<string, unknown> = {}) =>
  mount(SiteHeader, {
    props: { links, ...props },
    slots: {
      logo: '<a href="/">Acme</a>',
      actions: '<button type="button">Get started</button>',
    },
    attachTo: document.body,
  });

describe('SiteHeader', () => {
  it('renders the logo, the actions, and each nav link', () => {
    const wrapper = mountHeader();
    const nav = wrapper.get('[data-slot="site-header-nav"]');

    expect(
      nav.get('nav[data-slot="navigation-menu"]').attributes('aria-label'),
    ).toBe('Primary');

    expect(wrapper.get('[data-slot="site-header-logo"]').text()).toBe('Acme');

    expect(wrapper.get('[data-slot="site-header-actions"]').text()).toBe(
      'Get started',
    );

    expect(nav.findAll('a').map((link) => link.text())).toEqual([
      'Product',
      'Pricing',
      'Docs',
    ]);

    expect(nav.get('[aria-current="page"]').attributes('href')).toBe(
      '/pricing',
    );

    expect(
      nav.get('a[href="/product"]').attributes('aria-current'),
    ).toBeUndefined();
  });

  it('opens a group panel with its links on desktop', async () => {
    const wrapper = mountHeader({ links: groupedLinks });

    const trigger = wrapper.get(
      '[data-slot="site-header-nav"] [data-slot="navigation-menu-trigger"]',
    );

    expect(trigger.text()).toBe('Products');
    expect(trigger.classes()).toContain('bg-accent');

    await trigger.trigger('click');

    await settle();

    const panel = document.querySelector(
      '[data-slot="navigation-menu-content"]',
    );

    expect(
      [...(panel?.querySelectorAll('a') ?? [])].map((link) =>
        link.getAttribute('href'),
      ),
    ).toEqual(['/analytics', '/billing']);

    expect(panel?.textContent).toContain('Usage.');

    expect(
      panel?.querySelector('[aria-current="page"]')?.getAttribute('href'),
    ).toBe('/billing');
  });

  it('lists group links under their title in the mobile menu', async () => {
    const wrapper = mountHeader({ links: groupedLinks });

    await wrapper.get('[data-slot="site-header-menu"] button').trigger('click');

    await settle();

    const mobileNav = document.querySelector(
      '[data-slot="site-header-mobile-nav"]',
    );

    expect(
      [...(mobileNav?.children ?? [])].map((child) =>
        child.textContent?.trim(),
      ),
    ).toEqual(['Products', 'Analytics', 'Billing', 'Docs']);

    expect(
      mobileNav?.querySelector('[aria-current="page"]')?.getAttribute('href'),
    ).toBe('/billing');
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

    const mobileNav = panel?.querySelector(
      '[data-slot="site-header-mobile-nav"]',
    );

    const label = document.getElementById(
      panel?.getAttribute('aria-labelledby') ?? '',
    );

    expect(panel?.getAttribute('role')).toBe('dialog');
    expect(panel?.getAttribute('aria-modal')).toBe('true');
    expect(label?.textContent).toBe('Menu');
    expect(mobileNav?.textContent).toContain('Pricing');

    expect(
      mobileNav?.querySelector('[aria-current="page"]')?.getAttribute('href'),
    ).toBe('/pricing');

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );

    await settle();

    expect(document.activeElement).toBe(menu.element);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('leaves out the mobile menu when there are no links', () => {
    const wrapper = mountHeader({ links: [] });

    expect(wrapper.find('[data-slot="site-header-menu"]').exists()).toBe(false);
  });

  it('renders the menu trigger as a button', () => {
    const wrapper = mountHeader();
    const menu = wrapper.get('[data-slot="site-header-menu"] button');

    expect(menu.element.tagName).toBe('BUTTON');
    expect(menu.attributes('type')).toBe('button');
  });
});
