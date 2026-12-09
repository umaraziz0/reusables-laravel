import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vite-plus/test';

import SiteFooter from '@/components/SiteFooter.vue';

// oxlint-disable-next-line landmines/no-test-doubles -- The real usePage needs a booted Inertia app; the footer under test stays real.
vi.mock('@inertiajs/vue3', async (importOriginal) => ({
  // oxlint-disable-next-line typescript/consistent-type-imports -- Vitest's importOriginal needs the module type; a namespace import trips import/no-namespace.
  ...(await importOriginal<typeof import('@inertiajs/vue3')>()),
  usePage: () => ({ url: '/', props: { name: 'Acme' } }),
}));

describe('SiteFooter', () => {
  it('renders the logo, the short text, the link columns, and the copyright', () => {
    const wrapper = mount(SiteFooter);
    const logo = wrapper.get('[data-slot="site-footer-logo"]');

    expect(logo.attributes('href')).toBe('/');
    expect(logo.attributes('aria-label')).toBe('Acme');
    expect(logo.find('svg').exists()).toBe(true);

    expect(wrapper.get('[data-slot="site-footer-text"]').text()).not.toBe('');

    expect(
      wrapper.findAll('nav').map((nav) => nav.attributes('aria-label')),
    ).toEqual(['Product', 'Company', 'Legal']);

    expect(
      wrapper.get('nav[aria-label="Product"] a[href="#pricing"]').text(),
    ).toBe('Pricing');

    expect(wrapper.get('[data-slot="site-footer-copyright"]').text()).toBe(
      `© ${new Date().getFullYear()} Acme`,
    );
  });

  it('stacks the brand and columns until the desktop row', () => {
    const wrapper = mount(SiteFooter);
    const layout = wrapper.get('[data-slot="site-footer-columns"]');

    expect(layout.classes()).toContain('flex-col');
    expect(layout.classes()).toContain('md:flex-row');
  });

  it('merges a caller class onto the footer', () => {
    const wrapper = mount(SiteFooter, {
      props: { class: 'shadow-sm' },
    });

    const footer = wrapper.get('[data-slot="site-footer"]');

    expect(footer.classes()).toContain('shadow-sm');
    expect(footer.classes()).toContain('bg-background');
  });
});
