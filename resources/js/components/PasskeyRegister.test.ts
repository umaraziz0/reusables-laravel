import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { ref } from 'vue';

import PasskeyRegister from './PasskeyRegister.vue';

// oxlint-disable-next-line landmines/no-test-doubles -- The real composable needs a WebAuthn authenticator, which the test browser lacks; the form logic under test stays real.
vi.mock('@laravel/passkeys/vue', () => ({
  usePasskeyRegister: () => ({
    register: async (): Promise<void> => {},
    isLoading: ref(false),
    error: ref(null),
    isSupported: ref(true),
  }),
}));

enableAutoUnmount(afterEach);

afterEach(() => {
  vi.restoreAllMocks();
});

/** Chrome on macOS, so the suggested name doesn't depend on the machine running the tests. */
const MAC_CHROME_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

describe('PasskeyRegister', () => {
  it('suggests a name from the browser and OS each time the form opens', async () => {
    // oxlint-disable-next-line landmines/no-test-doubles -- The suggested name comes from the browser's user agent, which differs between the machines that run the tests.
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      MAC_CHROME_USER_AGENT,
    );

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
