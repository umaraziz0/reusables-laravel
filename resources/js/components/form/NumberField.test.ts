import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';

import NumberField from './NumberField.vue';

interface NumberFieldProps {
  modelValue?: number | null;
  defaultValue?: number;
  description?: string;
  error?: string;
  min?: number;
  max?: number;
  step?: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
  disabled?: boolean;
  readonly?: boolean;
}

interface NumberFieldOptions {
  attrs?: { placeholder?: string };
  attachTo?: HTMLElement;
}

const mountNumberField = (
  props: NumberFieldProps = {},
  options: NumberFieldOptions = {},
) =>
  mount(NumberField, {
    props: { label: 'Guests', name: 'guests', ...props },
    ...options,
  });

describe('NumberField', () => {
  it('links the label, description and error to the input', async () => {
    const wrapper = mountNumberField({
      description: 'Tables seat 8.',
      error: 'Too many guests.',
    });

    await settle();

    const input = wrapper.get('#guests');

    expect(wrapper.get('label').attributes('for')).toBe('guests');
    expect(input.attributes('aria-describedby')).toBe('guests-error');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(wrapper.text()).toContain('Too many guests.');
  });

  it('links the description when there is no error', async () => {
    const wrapper = mountNumberField({ description: 'Tables seat 8.' });

    await settle();

    expect(wrapper.get('#guests').attributes('aria-describedby')).toBe(
      'guests-description',
    );
  });

  it('emits numbers through v-model, and null when emptied', async () => {
    const wrapper = mountNumberField({ modelValue: 2, max: 3 });

    await settle();

    await wrapper.get('button[aria-label="Increase"]').trigger('click');

    await settle();

    expect(wrapper.emitted('update:modelValue')).toEqual([[3]]);

    await wrapper.get('#guests').setValue('');

    await settle();

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null]);
  });

  it('shows the formatted value, submits the plain number, and resets to the default', async () => {
    const form = document.createElement('form');

    document.body.append(form);

    const wrapper = mountNumberField(
      {
        defaultValue: 4.5,
        step: 0.5,
        format: { style: 'currency', currency: 'USD' },
        locale: 'en-US',
      },
      { attachTo: form },
    );

    await settle();

    const input = wrapper.get<HTMLInputElement>('#guests');

    expect(input.element.value).toBe('$4.50');
    expect(new FormData(form).get('guests')).toBe('4.5');

    await input.trigger('keydown', { key: 'ArrowUp' });

    await settle();

    expect(new FormData(form).get('guests')).toBe('5');

    form.reset();

    await settle();

    expect(input.element.value).toBe('$4.50');
    expect(new FormData(form).get('guests')).toBe('4.5');

    wrapper.unmount();

    form.remove();
  });

  it('passes native attributes to the input', async () => {
    const wrapper = mountNumberField({}, { attrs: { placeholder: '0' } });

    await settle();

    expect(wrapper.get('#guests').attributes('placeholder')).toBe('0');
  });

  it('disables the input and its buttons with the field', async () => {
    const wrapper = mountNumberField({ defaultValue: 2, disabled: true });

    await settle();

    expect(wrapper.get('#guests').attributes()).toHaveProperty('disabled');

    for (const button of wrapper.findAll('button')) {
      expect(button.attributes()).toHaveProperty('data-disabled');
    }
  });

  it('keeps a read-only value', async () => {
    const wrapper = mountNumberField({ defaultValue: 2, readonly: true });

    await settle();

    const input = wrapper.get<HTMLInputElement>('#guests');

    await input.trigger('keydown', { key: 'ArrowUp' });

    await settle();

    expect(input.attributes()).toHaveProperty('readonly');
    expect(input.element.value).toBe('2');
  });
});
