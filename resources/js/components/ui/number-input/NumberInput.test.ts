import type { VNode } from 'vue';

import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import { h, ref } from 'vue';

import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from '.';

const renderField = (
  rootProps: Record<string, unknown> = {},
  buttons: Array<VNode> = [h(NumberInputDecrement), h(NumberInputIncrement)],
): VNode =>
  h(NumberInput, rootProps, {
    default: () =>
      h(NumberInputGroup, null, {
        default: () => [
          buttons[0],
          h(NumberInputControl, { 'aria-label': 'Quantity' }),
          buttons[1],
        ],
      }),
  });

describe('NumberInput', () => {
  it('names its step buttons and draws minus and plus icons', async () => {
    const wrapper = mount(() => renderField({ defaultValue: 2 }));

    await settle();

    const [decrement, increment] = wrapper.findAll('button');

    expect(decrement.attributes('aria-label')).toBe('Decrease');
    expect(decrement.find('.lucide-minus').exists()).toBe(true);
    expect(increment.attributes('aria-label')).toBe('Increase');
    expect(increment.find('.lucide-plus').exists()).toBe(true);

    expect(
      wrapper.get<HTMLInputElement>('input[aria-label="Quantity"]').element
        .value,
    ).toBe('2');
  });

  it('merges a class onto the root', async () => {
    const wrapper = mount(() => renderField({ class: 'max-w-40' }));

    await settle();

    expect(wrapper.get('[data-slot="number-input"]').classes()).toContain(
      'max-w-40',
    );
  });

  it('binds the value with v-model and disables the button at its bound', async () => {
    const quantity = ref<number | null>(1);

    const wrapper = mount(() =>
      renderField({
        value: quantity.value,
        max: 2,
        'onUpdate:value': (value: number | null) => {
          quantity.value = value;
        },
      }),
    );

    await settle();

    await wrapper.get('input[aria-label="Quantity"]').trigger('keydown', {
      key: 'ArrowUp',
    });

    await settle();

    expect(quantity.value).toBe(2);

    expect(
      wrapper.get('[data-slot="number-input-increment"]').attributes(),
    ).toHaveProperty('data-disabled');
  });

  it('accepts custom button names and content', async () => {
    const wrapper = mount(() =>
      renderField({ defaultValue: 0 }, [
        h(NumberInputDecrement, { ariaLabel: 'Colder' }, () => 'Down'),
        h(NumberInputIncrement, { ariaLabel: 'Warmer' }, () => 'Up'),
      ]),
    );

    await settle();

    const [decrement, increment] = wrapper.findAll('button');

    expect(decrement.attributes('aria-label')).toBe('Colder');
    expect(decrement.text()).toBe('Down');
    expect(increment.attributes('aria-label')).toBe('Warmer');
    expect(increment.text()).toBe('Up');
  });
});
