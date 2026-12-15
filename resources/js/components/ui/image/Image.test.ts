import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { Image } from '.';

const photo = { src: '/photo.webp', alt: 'A lake', width: 800, height: 600 };

describe('Image', () => {
  it('renders a lazy img that reserves its space', () => {
    const wrapper = mount(Image, { props: photo });

    expect(wrapper.element.tagName).toBe('IMG');

    expect(wrapper.attributes()).toMatchObject({
      src: '/photo.webp',
      alt: 'A lake',
      width: '800',
      height: '600',
      loading: 'lazy',
      decoding: 'async',
    });

    expect(wrapper.attributes('fetchpriority')).toBeUndefined();
  });

  it('loads a priority image eagerly with high fetch priority', () => {
    const wrapper = mount(Image, { props: { ...photo, priority: true } });

    expect(wrapper.attributes()).toMatchObject({
      loading: 'eager',
      fetchpriority: 'high',
    });
  });

  it('orders sources from the widest screen down and gives each its own size', () => {
    const wrapper = mount(Image, {
      props: {
        ...photo,
        sources: [
          { from: 'md', src: '/tablet.webp', width: 1200, height: 600 },
          { from: 'xl', src: '/desktop.webp', width: 1600, height: 500 },
        ],
      },
    });

    expect(
      wrapper.findAll('picture > source').map((source) => source.attributes()),
    ).toEqual([
      {
        media: '(min-width: 80rem)',
        srcset: '/desktop.webp',
        width: '1600',
        height: '500',
      },
      {
        media: '(min-width: 48rem)',
        srcset: '/tablet.webp',
        width: '1200',
        height: '600',
      },
    ]);

    expect(wrapper.get('picture > img').attributes('src')).toBe('/photo.webp');
  });

  it('escapes spaces in a source URL, which would end the URL in a srcset', () => {
    const wrapper = mount(Image, {
      props: {
        ...photo,
        sources: [{ from: 'md', src: '/my photo.webp', width: 8, height: 6 }],
      },
    });

    expect(wrapper.get('source').attributes('srcset')).toBe('/my%20photo.webp');
  });

  it('accepts ready-made srcset and sizes on the image and on a source', () => {
    const wrapper = mount(Image, {
      props: {
        ...photo,
        sources: [
          {
            from: 'md',
            src: '/wide.webp',
            srcset: '/wide-1x.webp 800w, /wide-2x.webp 1600w',
            sizes: '50vw',
            width: 1600,
            height: 600,
          },
        ],
      },
      attrs: { srcset: '/small.webp 400w, /photo.webp 800w', sizes: '100vw' },
    });

    expect(wrapper.get('source').attributes()).toMatchObject({
      srcset: '/wide-1x.webp 800w, /wide-2x.webp 1600w',
      sizes: '50vw',
    });

    expect(wrapper.get('img').attributes()).toMatchObject({
      srcset: '/small.webp 400w, /photo.webp 800w',
      sizes: '100vw',
    });
  });

  it('puts classes and other attributes on the img when it has sources', () => {
    const wrapper = mount(Image, {
      props: {
        ...photo,
        sources: [{ from: 'md', src: '/wide.webp', width: 16, height: 6 }],
      },
      attrs: { class: 'w-full', id: 'hero' },
    });

    expect(wrapper.get('img').classes()).toContain('w-full');
    expect(wrapper.get('img').attributes('id')).toBe('hero');

    expect(wrapper.get('picture').attributes()).toEqual({ class: 'contents' });
  });

  it('renders the same image on the server', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(Image, {
            ...photo,
            sources: [{ from: 'md', src: '/wide.webp', width: 16, height: 6 }],
          }),
      }),
    );

    expect(html).toContain(
      '<source media="(min-width: 48rem)" srcset="/wide.webp" width="16" height="6">',
    );

    expect(html).toContain('loading="lazy"');
    expect(html).toContain('src="/photo.webp"');
  });
});
