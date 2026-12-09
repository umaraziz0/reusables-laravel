import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';

import SiteFooter from './SiteFooter.vue';

const columns = [
  {
    title: 'Product',
    links: [
      { title: 'Overview', href: '/overview' },
      { title: 'Pricing', href: '/pricing' },
    ],
  },
  {
    title: 'Company',
    links: [{ title: 'About', href: '/about' }],
  },
];

describe('SiteFooter', () => {
  it('renders the logo, the short text, the link columns, and the copyright', () => {
    const wrapper = mount(SiteFooter, {
      props: { columns },
      slots: {
        logo: '<a href="/">Acme</a>',
        text: 'Tools for teams that ship.',
        copyright: '© 2026 Acme',
      },
    });

    expect(wrapper.get('[data-slot="site-footer-logo"]').text()).toBe('Acme');

    expect(wrapper.get('[data-slot="site-footer-text"]').text()).toBe(
      'Tools for teams that ship.',
    );

    expect(wrapper.get('[data-slot="site-footer-copyright"]').text()).toBe(
      '© 2026 Acme',
    );

    const product = wrapper.get('nav[aria-label="Product"]');

    expect(product.get('p').text()).toBe('Product');
    expect(product.get('a[href="/overview"]').text()).toBe('Overview');
    expect(product.get('a[href="/pricing"]').text()).toBe('Pricing');

    expect(wrapper.get('nav[aria-label="Company"] a').attributes('href')).toBe(
      '/about',
    );
  });

  it('stacks the brand and columns until the desktop row', () => {
    const wrapper = mount(SiteFooter, {
      props: { columns },
      slots: { logo: 'Acme' },
    });

    const layout = wrapper.get('[data-slot="site-footer-columns"]');

    expect(layout.classes()).toContain('flex-col');
    expect(layout.classes()).toContain('md:flex-row');

    expect(wrapper.find('[data-slot="site-footer-copyright"]').exists()).toBe(
      false,
    );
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
