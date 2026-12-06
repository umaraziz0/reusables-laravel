import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';

import { InputGroupButton } from '@/components/ui/input-group';

import InputGroupField from './InputGroupField.vue';

describe('InputGroupField', () => {
  it('links the label to the input using the name when no id is given', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Website', name: 'website' },
    });

    await settle();

    expect(wrapper.get('input').attributes('id')).toBe('website');
    expect(wrapper.get('label').attributes('for')).toBe('website');
  });

  it('prefers an explicit id over the name', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Website', name: 'website', id: 'profile-website' },
    });

    await settle();

    expect(wrapper.get('input').attributes('id')).toBe('profile-website');
    expect(wrapper.get('label').attributes('for')).toBe('profile-website');
  });

  it('visually hides the label when hideLabel is set', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Search', name: 'search', hideLabel: true },
    });

    await settle();

    expect(wrapper.get('label').classes()).toContain('sr-only');
  });

  it('marks the input required with a decorative asterisk', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Email', name: 'email', required: true },
    });

    await settle();

    expect(wrapper.get('input').attributes()).toHaveProperty('required');
    expect(wrapper.get('label span').attributes('aria-hidden')).toBe('true');
  });

  it('passes extra attributes to the input rather than the wrapper', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Website', name: 'website' },
      attrs: { placeholder: 'example', autocomplete: 'off' },
    });

    await settle();

    expect(wrapper.get('input').attributes('placeholder')).toBe('example');
    expect(wrapper.get('input').attributes('autocomplete')).toBe('off');
    expect(wrapper.attributes('placeholder')).toBeUndefined();
  });

  it('describes the input with the description and any extra ids', async () => {
    const wrapper = mount(InputGroupField, {
      props: {
        label: 'API key',
        name: 'api_key',
        description: 'Shown only once.',
        ariaDescribedby: 'key-hint',
      },
    });

    await settle();

    expect(wrapper.get('input').attributes('aria-describedby')).toBe(
      'key-hint api_key-description',
    );

    expect(wrapper.get('#api_key-description').text()).toBe('Shown only once.');
  });

  it('describes the input with the error and marks it invalid', async () => {
    const wrapper = mount(InputGroupField, {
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

  it('emits typed values through v-model', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Search', name: 'search', modelValue: '' },
    });

    await settle();

    await wrapper.get('input').setValue('invoices');

    expect(wrapper.emitted('update:modelValue')).toEqual([['invoices']]);
  });

  it('renders each slot in an addon aligned to its side', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Website', name: 'website' },
      slots: {
        start: 'https://',
        end: '.com',
        'block-start': 'Header',
        'block-end': 'Footer',
      },
    });

    await settle();

    const addonTextByAlign = Object.fromEntries(
      wrapper
        .findAll('[data-slot="input-group-addon"]')
        .map((addon) => [addon.attributes('data-align'), addon.text()]),
    );

    expect(addonTextByAlign).toEqual({
      'inline-start': 'https://',
      'inline-end': '.com',
      'block-start': 'Header',
      'block-end': 'Footer',
    });
  });

  it('keeps addon buttons from submitting the surrounding form', async () => {
    const wrapper = mount({
      components: { InputGroupField, InputGroupButton },
      template: `
        <form>
          <InputGroupField label="API key" name="api_key">
            <template #end>
              <InputGroupButton>Copy</InputGroupButton>
            </template>
          </InputGroupField>
        </form>
      `,
    });

    await settle();

    expect(wrapper.get('button').attributes('type')).toBe('button');
  });

  it('renders no addons when no slots are given', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Website', name: 'website' },
    });

    await settle();

    expect(wrapper.find('[data-slot="input-group-addon"]').exists()).toBe(
      false,
    );
  });

  it('disables the input and marks the group disabled', async () => {
    const wrapper = mount(InputGroupField, {
      props: { label: 'Account ID', name: 'account_id', disabled: true },
    });

    await settle();

    expect(wrapper.get('input').attributes()).toHaveProperty('disabled');

    expect(
      wrapper.get('[data-slot="input-group"]').attributes('data-disabled'),
    ).toBe('true');
  });
});
