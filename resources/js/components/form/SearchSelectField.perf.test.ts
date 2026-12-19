import { settle } from '@ui-sdk/core/testing';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { defineComponent, h, ref } from 'vue';

import { countElements, manyOptions, trackRenders } from '@/vitest.perf';

import SearchSelectField from './SearchSelectField.vue';

const OPTIONS = manyOptions(5000);

// happy-dom has no layout, so the virtualizer draws no rows here: this only
// catches rendering every option. tests/Browser/Components/SearchSelectFieldTest.php
// checks the drawn window in a real browser.
const MAX_RENDERED_OPTIONS = 30;

function renderedOptionCount(): number {
  return document.body.querySelectorAll('[role="option"]').length;
}

async function search(term: string): Promise<void> {
  const input = document.body.querySelector<HTMLInputElement>(
    'input[role="combobox"]',
  );

  if (!input) {
    throw new Error('The search input is not rendered; open the list first.');
  }

  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set?.call(input, term);

  input.dispatchEvent(new Event('input', { bubbles: true }));

  await settle();
}

enableAutoUnmount(afterEach);

describe('SearchSelectField performance', () => {
  it('renders no options while closed, however many it has', async () => {
    mount(SearchSelectField, {
      props: { label: 'Item', name: 'item', options: OPTIONS },
      attachTo: document.body,
    });

    await settle();

    expect(renderedOptionCount()).toBe(0);
    expect(countElements()).toBeLessThan(50);
  });

  it('does not render every option when open or while searching', async () => {
    const wrapper = mount(SearchSelectField, {
      props: { label: 'Item', name: 'item', options: OPTIONS },
      attachTo: document.body,
    });

    await settle();

    await wrapper.get('button').trigger('click');

    await settle();

    expect(renderedOptionCount()).toBeLessThanOrEqual(MAX_RENDERED_OPTIONS);

    await search('Option 1');

    expect(renderedOptionCount()).toBeLessThanOrEqual(MAX_RENDERED_OPTIONS);
  });

  it('does not re-render when unrelated parent state changes', async () => {
    const renders = trackRenders();
    const unrelated = ref(0);

    mount(
      defineComponent({
        setup: () => () =>
          h('div', [
            h('span', unrelated.value),
            h(SearchSelectField, {
              label: 'Item',
              name: 'item',
              options: OPTIONS,
              ...renders.hooks,
            }),
          ]),
      }),
      { attachTo: document.body },
    );

    await settle();

    renders.reset();

    unrelated.value += 1;

    await settle();

    expect(renders.count).toBe(0);
  });
});
