import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';

import Button from './Button.vue';

describe('Button', () => {
  it('passes attributes through to the rendered button', () => {
    const wrapper = mount(Button, {
      attrs: { 'data-test': 'save-button', disabled: true },
      slots: { default: 'Save' },
    });

    const button = wrapper.get('button');

    expect(button.attributes('data-test')).toBe('save-button');
    expect(button.attributes()).toHaveProperty('disabled');
  });
});
