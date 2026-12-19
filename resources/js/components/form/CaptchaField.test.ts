import type { Turnstile, TurnstileRenderOptions } from '@/lib/turnstile';

import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { h, ref } from 'vue';

import CaptchaField from './CaptchaField.vue';

enableAutoUnmount(afterEach);

const TURNSTILE_SCRIPT = 'script[src*="challenges.cloudflare.com/turnstile"]';

interface CaptchaFieldTestProps {
  modelValue?: string;
  error?: string;
}

/** The options of the most recent `turnstile.render` call, so a test can play Cloudflare's part. */
let renderOptions: TurnstileRenderOptions;

const turnstile = {
  // oxlint-disable-next-line landmines/no-test-doubles -- Plays Cloudflare's widget, so the tests load nothing over the network.
  render: vi.fn<Turnstile['render']>((_container, options) => {
    renderOptions = options;

    return 'widget-1';
  }),
  reset: vi.fn<Turnstile['reset']>(),
  remove: vi.fn<Turnstile['remove']>(),
};

beforeEach(() => {
  vi.clearAllMocks();

  // oxlint-disable-next-line landmines/no-test-doubles -- Turnstile is Cloudflare's cross-origin script, which the tests keep off the network; the field's logic under test stays real.
  vi.stubGlobal('turnstile', turnstile);

  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'site-key');
});

afterEach(() => {
  vi.unstubAllGlobals();

  vi.unstubAllEnvs();
});

const mountField = async (props: CaptchaFieldTestProps = {}) => {
  const wrapper = mount(CaptchaField, {
    props: { label: 'Verification', ...props },
  });

  await flushPromises();

  return wrapper;
};

describe('CaptchaField', () => {
  it('submits the token from a passed challenge under the field name', async () => {
    const wrapper = await mountField();

    renderOptions.callback?.('passed-token');

    await flushPromises();

    expect(wrapper.get('input[type="hidden"]').attributes('name')).toBe(
      'captcha',
    );

    expect(
      wrapper.get<HTMLInputElement>('input[type="hidden"]').element.value,
    ).toBe('passed-token');

    expect(wrapper.emitted('update:modelValue')).toEqual([['passed-token']]);
  });

  it('shows a server error like other fields and links it to the challenge', async () => {
    const wrapper = await mountField({
      error: 'The captcha verification failed. Please try again.',
    });

    const error = wrapper.get('#captcha-error');

    expect(error.text()).toBe(
      'The captcha verification failed. Please try again.',
    );

    expect(error.attributes('role')).toBe('alert');

    expect(wrapper.get('fieldset').attributes('aria-describedby')).toBe(
      'captcha-error',
    );
  });

  it('clears the token when it expires or the challenge fails', async () => {
    const wrapper = await mountField();

    renderOptions.callback?.('passed-token');

    renderOptions['expired-callback']?.();

    renderOptions.callback?.('second-token');

    renderOptions['error-callback']?.('300010');

    await flushPromises();

    expect(wrapper.emitted('update:modelValue')).toEqual([
      ['passed-token'],
      [''],
      ['second-token'],
      [''],
    ]);

    expect(wrapper.emitted('expired')).toHaveLength(1);

    expect(wrapper.emitted('error')).toEqual([['300010']]);
  });

  it('shows a failed challenge over the server error until a challenge passes', async () => {
    const serverError = 'The captcha verification failed. Please try again.';

    const wrapper = await mountField({ error: serverError });

    renderOptions['error-callback']?.('300010');

    await flushPromises();

    expect(wrapper.get('#captcha-error').text()).toBe(
      'The captcha verification failed. Reload the page and try again.',
    );

    renderOptions.callback?.('passed-token');

    await flushPromises();

    expect(wrapper.get('#captcha-error').text()).toBe(serverError);
  });

  it('starts a new challenge and clears the token and failure message on reset', async () => {
    const field = ref<{ reset: () => void }>();

    const token = ref('spent-token');

    const wrapper = mount(() =>
      h(CaptchaField, {
        ref: field,
        label: 'Verification',
        modelValue: token.value,
        'onUpdate:modelValue': (value: string) => {
          token.value = value;
        },
      }),
    );

    await flushPromises();

    renderOptions['error-callback']?.('300010');

    token.value = 'spent-token';

    await flushPromises();

    expect(wrapper.find('#captcha-error').exists()).toBe(true);

    field.value?.reset();

    await flushPromises();

    expect(wrapper.find('#captcha-error').exists()).toBe(false);

    expect(turnstile.reset).toHaveBeenCalledWith('widget-1');

    expect(token.value).toBe('');
  });

  it('removes the widget when the field unmounts', async () => {
    const wrapper = await mountField();

    wrapper.unmount();

    expect(turnstile.remove).toHaveBeenCalledWith('widget-1');
  });

  it('shows an error when the Turnstile script fails to load', async () => {
    vi.unstubAllGlobals();

    const wrapper = mount(CaptchaField, {
      props: { label: 'Verification' },
    });

    document.head
      .querySelector(TURNSTILE_SCRIPT)
      ?.dispatchEvent(new Event('error'));

    await flushPromises();

    expect(wrapper.get('#captcha-error').text()).toContain('could not load');
  });

  it('shows an error instead of an empty box when no site key is set', async () => {
    vi.stubEnv('VITE_TURNSTILE_SITE_KEY', '');

    const wrapper = mount(CaptchaField, { props: { label: 'Verification' } });

    await flushPromises();

    expect(turnstile.render).not.toHaveBeenCalled();

    expect(document.head.querySelector(TURNSTILE_SCRIPT)).toBeNull();

    expect(wrapper.get('#captcha-error').text()).toContain('not set up');
  });

  it('loads the script again after it loaded without the Turnstile API', async () => {
    vi.unstubAllGlobals();

    vi.resetModules();

    const { default: FreshCaptchaField } = await import('./CaptchaField.vue');

    const appended: Array<Node> = [];

    // oxlint-disable-next-line landmines/no-test-doubles -- The test keeps Cloudflare's script out of the DOM, so it never loads over the network, and fires its load event itself.
    const append = vi
      .spyOn(document.head, 'append')
      .mockImplementation((...nodes) => {
        for (const node of nodes) {
          if (typeof node !== 'string') {
            appended.push(node);
          }
        }
      });

    mount(FreshCaptchaField, { props: { label: 'Verification' } });

    appended[0]?.dispatchEvent(new Event('load'));

    await flushPromises();

    mount(FreshCaptchaField, { props: { label: 'Verification' } });

    await flushPromises();

    expect(append).toHaveBeenCalledTimes(2);

    append.mockRestore();
  });
});
