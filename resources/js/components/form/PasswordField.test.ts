import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';

import PasswordField from './PasswordField.vue';

interface PasswordFieldProps {
  modelValue?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  readonly?: boolean;
  autocomplete?: 'current-password' | 'new-password' | 'off';
}

interface PasswordFieldOptions {
  attrs?: { placeholder?: string };
  attachTo?: HTMLElement;
}

const mountPasswordField = (
  props: PasswordFieldProps = {},
  options: PasswordFieldOptions = {},
) =>
  mount(PasswordField, {
    props: { label: 'Password', name: 'password', ...props },
    ...options,
  });

describe('PasswordField', () => {
  it('hides the password by default and shows it when the toggle is pressed', async () => {
    const wrapper = mountPasswordField();

    await settle();

    const toggle = wrapper.get('button');

    expect(wrapper.get('input').attributes('type')).toBe('password');
    expect(toggle.attributes('type')).toBe('button');
    expect(toggle.attributes('aria-controls')).toBe('password');

    await toggle.trigger('click');

    await settle();

    expect(wrapper.get('input').attributes('type')).toBe('text');

    await toggle.trigger('click');

    await settle();

    expect(wrapper.get('input').attributes('type')).toBe('password');
  });

  it('links the label, description and error to the input', async () => {
    const wrapper = mountPasswordField({
      description: 'At least 8 characters.',
      error: 'The password is too short.',
    });

    await settle();

    const input = wrapper.get('input');

    expect(input.attributes('id')).toBe('password');
    expect(wrapper.get('label').attributes('for')).toBe('password');
    expect(input.attributes('aria-describedby')).toBe('password-error');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(wrapper.text()).toContain('The password is too short.');
  });

  it('emits typed values through v-model', async () => {
    const wrapper = mountPasswordField({ modelValue: '' });

    await settle();

    await wrapper.get('input').setValue('hunter2');

    expect(wrapper.emitted('update:modelValue')).toEqual([['hunter2']]);
  });

  it('passes autocomplete and native attributes to the input', async () => {
    const wrapper = mountPasswordField(
      { autocomplete: 'new-password' },
      { attrs: { placeholder: 'Password' } },
    );

    await settle();

    const input = wrapper.get('input');

    expect(input.attributes('autocomplete')).toBe('new-password');
    expect(input.attributes('placeholder')).toBe('Password');
    expect(input.attributes('name')).toBe('password');
  });

  it('toggles without submitting its form, and submitting hides the password', async () => {
    const form = document.createElement('form');

    let submitCount = 0;

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      submitCount += 1;
    });

    document.body.append(form);

    const wrapper = mountPasswordField({}, { attachTo: form });

    await settle();

    wrapper.get('button').element.click();

    await settle();

    expect(wrapper.get('input').attributes('type')).toBe('text');
    expect(submitCount).toBe(0);

    form.requestSubmit();

    await settle();

    expect(submitCount).toBe(1);
    expect(wrapper.get('input').attributes('type')).toBe('password');

    wrapper.unmount();

    form.remove();
  });

  it('disables the toggle with the field', async () => {
    const wrapper = mountPasswordField({ disabled: true });

    await settle();

    expect(wrapper.get('input').attributes()).toHaveProperty('disabled');
    expect(wrapper.get('button').attributes()).toHaveProperty('disabled');
  });

  it('still shows a read-only password', async () => {
    const wrapper = mountPasswordField({ readonly: true });

    await settle();

    expect(wrapper.get('input').attributes()).toHaveProperty('readonly');

    await wrapper.get('button').trigger('click');

    await settle();

    expect(wrapper.get('input').attributes('type')).toBe('text');
  });
});
