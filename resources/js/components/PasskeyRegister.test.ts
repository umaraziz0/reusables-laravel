// @vitest-environment-options {"settings":{"navigator":{"userAgent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"}}}

import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { ref } from 'vue';

import PasskeyRegister from './PasskeyRegister.vue';

// oxlint-disable-next-line landmines/no-test-doubles -- The real composable needs WebAuthn, which happy-dom lacks; the form logic under test stays real.
vi.mock('@laravel/passkeys/vue', () => ({
  usePasskeyRegister: () => ({
    register: async (): Promise<void> => {},
    isLoading: ref(false),
    error: ref(null),
    isSupported: ref(true),
  }),
}));

enableAutoUnmount(afterEach);

describe('PasskeyRegister', () => {
  it('suggests a name from the browser and OS each time the form opens', async () => {
    const wrapper = mount(PasskeyRegister);

    await wrapper.get('button').trigger('click');

    expect(wrapper.get<HTMLInputElement>('#passkey-name').element.value).toBe(
      'Chrome on Mac',
    );

    await wrapper.get('button[type="button"]').trigger('click');

    await wrapper.get('button').trigger('click');

    expect(wrapper.get<HTMLInputElement>('#passkey-name').element.value).toBe(
      'Chrome on Mac',
    );
  });
});
