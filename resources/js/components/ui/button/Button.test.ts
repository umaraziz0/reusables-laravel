import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import { h } from 'vue';

import Button from './Button.vue';

describe('Button', () => {
  it('exposes the rendered element as its root so a parent part can bind to it', () => {
    const wrapper = mount(Button, {
      slots: {
        render: ({ props }: { props: Record<string, unknown> }) =>
          h('a', { ...props, href: '/docs' }, 'Docs'),
      },
    });

    expect(wrapper.element).toBeInstanceOf(HTMLAnchorElement);
  });
});
