import type { InputTypeHTMLAttribute } from 'vue';

import { settle } from '@ui-sdk/core/testing';
import { flushPromises, mount } from '@vue/test-utils';
import '@zootools/email-spell-checker';
import { describe, expect, it, vi } from 'vite-plus/test';

import InputField from './InputField.vue';

const MISSPELLED_EMAIL = 'jane@gmial.com';

const CORRECTED_EMAIL = 'jane@gmail.com';

interface EmailFieldProps {
  modelValue?: string;
  description?: string;
  error?: string;
  type?: InputTypeHTMLAttribute;
}

const mountEmailField = (props: EmailFieldProps = {}) =>
  mount(InputField, {
    props: { label: 'Email', name: 'email', type: 'email', ...props },
  });

interface PasswordFieldProps {
  modelValue?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
}

const mountPasswordField = (
  props: PasswordFieldProps = {},
  attachTo?: HTMLElement,
) =>
  mount(InputField, {
    props: { label: 'Password', name: 'password', type: 'password', ...props },
    attachTo,
  });

const blurWithValue = async (
  wrapper: ReturnType<typeof mountEmailField>,
  value: string,
): Promise<void> => {
  const input = wrapper.get('input');

  await input.setValue(value);

  await input.trigger('blur');
};

describe('InputField', () => {
  it('links the label to the input using the name when no id is given', async () => {
    const wrapper = mount(InputField, {
      props: { label: 'Full name', name: 'full_name' },
    });

    await settle();

    expect(wrapper.get('input').attributes('id')).toBe('full_name');
    expect(wrapper.get('label').attributes('for')).toBe('full_name');
  });

  it('prefers an explicit id over the name', async () => {
    const wrapper = mount(InputField, {
      props: { label: 'Full name', name: 'full_name', id: 'profile-name' },
    });

    await settle();

    expect(wrapper.get('input').attributes('id')).toBe('profile-name');
    expect(wrapper.get('label').attributes('for')).toBe('profile-name');
  });

  it('visually hides the label when hideLabel is set', async () => {
    const wrapper = mount(InputField, {
      props: { label: 'Notes', name: 'notes', hideLabel: true },
    });

    await settle();

    expect(wrapper.get('label').classes()).toContain('sr-only');
  });

  it('marks the input required with a decorative asterisk', async () => {
    const wrapper = mount(InputField, {
      props: { label: 'Full name', name: 'full_name', required: true },
    });

    await settle();

    expect(wrapper.get('input').attributes()).toHaveProperty('required');
    expect(wrapper.get('label span').attributes('aria-hidden')).toBe('true');
  });

  it('passes extra attributes to the input rather than the wrapper', async () => {
    const wrapper = mount(InputField, {
      props: { label: 'Name', name: 'name' },
      attrs: { placeholder: 'Jane Doe', autocomplete: 'name' },
    });

    await settle();

    expect(wrapper.get('input').attributes('placeholder')).toBe('Jane Doe');
    expect(wrapper.get('input').attributes('autocomplete')).toBe('name');
    expect(wrapper.attributes('placeholder')).toBeUndefined();
  });

  it('describes the input with the description and any extra ids', async () => {
    const wrapper = mount(InputField, {
      props: {
        label: 'API token',
        name: 'api_token',
        description: 'Shown only once.',
        ariaDescribedby: 'token-hint',
      },
    });

    await settle();

    expect(wrapper.get('input').attributes('aria-describedby')).toBe(
      'token-hint api_token-description',
    );

    expect(wrapper.get('#api_token-description').text()).toBe(
      'Shown only once.',
    );
  });

  it('describes the input with the error and marks it invalid', async () => {
    const wrapper = mount(InputField, {
      props: {
        label: 'Username',
        name: 'username',
        description: '3–30 characters.',
        error: 'Username must be at least 3 characters.',
      },
    });

    await settle();

    const input = wrapper.get('input');

    expect(input.attributes('aria-describedby')).toBe('username-error');
    expect(input.attributes('aria-invalid')).toBe('true');

    expect(wrapper.get('#username-error').text()).toBe(
      'Username must be at least 3 characters.',
    );

    expect(wrapper.attributes('data-invalid')).toBe('');
  });

  it('omits aria-describedby when there is nothing to describe', async () => {
    const wrapper = mount(InputField, {
      props: { label: 'Name', name: 'name' },
    });

    await settle();

    expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined();
    expect(wrapper.attributes('data-invalid')).toBeUndefined();
  });

  it('emits typed values through v-model', async () => {
    const wrapper = mount(InputField, {
      props: { label: 'Name', name: 'name', modelValue: '' },
    });

    await settle();

    await wrapper.get('input').setValue('Jane');

    expect(wrapper.emitted('update:modelValue')).toEqual([['Jane']]);
  });

  describe('password input', () => {
    it('hides the password behind a toggle named "Show password"', async () => {
      const wrapper = mountPasswordField();

      await settle();

      const toggle = wrapper.get('button');

      expect(wrapper.get('input').attributes('type')).toBe('password');
      expect(toggle.attributes('type')).toBe('button');
      expect(toggle.attributes('aria-label')).toBe('Show password');
      expect(toggle.attributes('aria-pressed')).toBe('false');
      expect(toggle.attributes('aria-controls')).toBe('password');
      expect(toggle.find('.lucide-eye').exists()).toBe(true);
    });

    it('shows and hides the password when the toggle is pressed', async () => {
      const wrapper = mountPasswordField();

      await settle();

      const toggle = wrapper.get('button');

      await toggle.trigger('click');

      await settle();

      expect(wrapper.get('input').attributes('type')).toBe('text');
      expect(toggle.attributes('aria-pressed')).toBe('true');
      expect(toggle.attributes('aria-label')).toBe('Show password');
      expect(toggle.find('.lucide-eye-off').exists()).toBe(true);

      await toggle.trigger('click');

      await settle();

      expect(wrapper.get('input').attributes('type')).toBe('password');
      expect(toggle.attributes('aria-pressed')).toBe('false');
      expect(toggle.find('.lucide-eye').exists()).toBe(true);
    });

    it('links the label, description and error to the password input', async () => {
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
    });

    it('emits typed values through v-model', async () => {
      const wrapper = mountPasswordField({ modelValue: '' });

      await settle();

      await wrapper.get('input').setValue('hunter2');

      expect(wrapper.emitted('update:modelValue')).toEqual([['hunter2']]);
    });

    it('passes autocomplete and native attributes to the input', async () => {
      const wrapper = mount(InputField, {
        props: { label: 'Password', name: 'password', type: 'password' },
        attrs: { autocomplete: 'new-password', placeholder: 'Password' },
      });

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

      const wrapper = mountPasswordField({}, form);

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
      const wrapper = mount(InputField, {
        props: { label: 'Password', name: 'password', type: 'password' },
        attrs: { readonly: true },
      });

      await settle();

      expect(wrapper.get('input').attributes()).toHaveProperty('readonly');

      await wrapper.get('button').trigger('click');

      await settle();

      expect(wrapper.get('input').attributes('type')).toBe('text');
    });

    it.each<InputTypeHTMLAttribute | undefined>([
      undefined,
      'text',
      'email',
      'number',
      'search',
      'tel',
      'url',
    ])('renders no toggle for type %s', async (type) => {
      const wrapper = mount(InputField, {
        props: { label: 'Name', name: 'name', type },
      });

      await settle();

      expect(wrapper.find('button').exists()).toBe(false);
      expect(wrapper.find('[data-slot="password-input"]').exists()).toBe(false);
    });
  });

  describe('email suggestion', () => {
    it('suggests a correction when a misspelled email loses focus', async () => {
      const wrapper = mountEmailField();

      await settle();

      await blurWithValue(wrapper, MISSPELLED_EMAIL);

      await vi.waitFor(() => {
        expect(wrapper.get('[role="status"]').text()).toBe(
          `Did you mean ${CORRECTED_EMAIL}?`,
        );
      });

      expect(wrapper.get('input').attributes('aria-describedby')).toBe(
        'email-description',
      );
    });

    it('emits the suggestion through v-model when clicked', async () => {
      const wrapper = mountEmailField({ modelValue: '' });

      await settle();

      await blurWithValue(wrapper, MISSPELLED_EMAIL);

      await vi.waitFor(() => wrapper.get('[role="status"] button'));

      await wrapper.get('[role="status"] button').trigger('click');

      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
        CORRECTED_EMAIL,
      ]);

      expect(wrapper.find('[role="status"]').exists()).toBe(false);
    });

    it('applies the suggestion without v-model bound', async () => {
      const wrapper = mountEmailField();

      await settle();

      await blurWithValue(wrapper, MISSPELLED_EMAIL);

      await vi.waitFor(() => wrapper.get('[role="status"] button'));

      await wrapper.get('[role="status"] button').trigger('click');

      expect(wrapper.get('input').element.value).toBe(CORRECTED_EMAIL);
    });

    it('restores the description once the user types again', async () => {
      const wrapper = mountEmailField({ description: 'We never share it.' });

      await settle();

      await blurWithValue(wrapper, MISSPELLED_EMAIL);

      await vi.waitFor(() => wrapper.get('[role="status"]'));

      await wrapper.get('input').setValue('jane@');

      expect(wrapper.find('[role="status"]').exists()).toBe(false);

      expect(wrapper.get('#email-description').text()).toBe(
        'We never share it.',
      );
    });

    it('shows the error instead of the suggestion', async () => {
      const wrapper = mountEmailField({ error: 'Email is taken.' });

      await settle();

      await blurWithValue(wrapper, MISSPELLED_EMAIL);

      await vi.waitFor(() => {
        expect(wrapper.get('[role="alert"]').text()).toBe('Email is taken.');
      });

      expect(wrapper.find('[role="status"]').exists()).toBe(false);
    });

    it('does not suggest anything for a correctly spelled email', async () => {
      const wrapper = mountEmailField();

      await settle();

      await blurWithValue(wrapper, CORRECTED_EMAIL);

      await flushPromises();

      expect(wrapper.find('[role="status"]').exists()).toBe(false);
    });

    it('does not suggest anything for non-email inputs', async () => {
      const wrapper = mountEmailField({ type: 'text' });

      await settle();

      await blurWithValue(wrapper, MISSPELLED_EMAIL);

      await flushPromises();

      expect(wrapper.find('[role="status"]').exists()).toBe(false);
    });
  });
});
