import type { VNode } from 'vue';

import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import { h, ref } from 'vue';

import { PasswordInput, PasswordInputControl, PasswordInputToggle } from '.';

const renderField = (
  rootProps: Record<string, unknown> = {},
  toggle: VNode = h(PasswordInputToggle),
): VNode =>
  h(PasswordInput, rootProps, {
    default: () => [
      h(PasswordInputControl, { 'aria-label': 'Password' }),
      toggle,
    ],
  });

describe('PasswordInput', () => {
  it('renders a password field with a "Show password" toggle', async () => {
    const wrapper = mount(() => renderField({ class: 'max-w-xs' }));

    await settle();

    const toggle = wrapper.get('button');

    expect(wrapper.get('[data-slot="password-input"]').classes()).toContain(
      'max-w-xs',
    );

    expect(wrapper.get('input').attributes('type')).toBe('password');
    expect(toggle.attributes('aria-label')).toBe('Show password');
    expect(toggle.attributes('aria-pressed')).toBe('false');
    expect(toggle.find('.lucide-eye').exists()).toBe(true);
  });

  it('swaps the icon and pressed state while the password is shown', async () => {
    const wrapper = mount(() => renderField());

    await settle();

    await wrapper.get('button').trigger('click');

    await settle();

    const toggle = wrapper.get('button');

    expect(wrapper.get('input').attributes('type')).toBe('text');
    expect(toggle.attributes('aria-pressed')).toBe('true');
    expect(toggle.find('.lucide-eye-off').exists()).toBe(true);
  });

  it('binds the value with v-model', async () => {
    const password = ref('');

    const wrapper = mount(() =>
      renderField({
        modelValue: password.value,
        'onUpdate:modelValue': (value: string) => {
          password.value = value;
        },
      }),
    );

    await settle();

    await wrapper.get('input').setValue('hunter2');

    expect(password.value).toBe('hunter2');
  });

  it('accepts a custom toggle name and content', async () => {
    const wrapper = mount(() =>
      renderField(
        {},
        h(
          PasswordInputToggle,
          { ariaLabel: 'Show recovery key' },
          {
            default: ({ state }: { state: { visible: boolean } }) =>
              state.visible ? 'Hide' : 'Show',
          },
        ),
      ),
    );

    await settle();

    const toggle = wrapper.get('button');

    expect(toggle.attributes('aria-label')).toBe('Show recovery key');
    expect(toggle.text()).toBe('Show');
  });
});
