import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { defineComponent, h } from 'vue';

import Login from './Login.vue';

enableAutoUnmount(afterEach);

/** Inertia's form needs a booted app. This one only renders the fields. */
const FormStub = defineComponent({
  name: 'FormStub',
  setup:
    (_props, { slots }) =>
    () =>
      h('form', slots.default?.({ errors: {}, processing: false })),
});

const mountLogin = () =>
  mount(Login, {
    props: { canResetPassword: false },
    global: {
      stubs: { Form: FormStub, Head: true },
      directives: { focus: {} },
    },
  });

describe('Login', () => {
  it('shows and hides the password with its toggle', async () => {
    const wrapper = mountLogin();

    const password = wrapper.get<HTMLInputElement>('#password').element;

    expect(password.type).toBe('password');

    await wrapper.get('[aria-label="Show password"]').trigger('click');

    expect(password.type).toBe('text');

    await wrapper.get('[aria-label="Hide password"]').trigger('click');

    expect(password.type).toBe('password');
  });
});
