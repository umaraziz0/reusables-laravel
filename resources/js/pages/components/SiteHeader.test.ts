import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';

import SiteHeader from './SiteHeader.vue';
import {
  mountPreviewPage,
  pressKey,
  queryOrFail,
  resetViewport,
  SETTLE,
} from './testing';

// oxlint-disable-next-line landmines/no-test-doubles -- The real usePage needs a booted Inertia app; the page under test stays real.
vi.mock('@inertiajs/vue3', async (importOriginal) => ({
  // oxlint-disable-next-line typescript/consistent-type-imports -- Vitest's importOriginal needs the module type; a namespace import trips import/no-namespace.
  ...(await importOriginal<typeof import('@inertiajs/vue3')>()),
  usePage: () => ({ url: '/', props: {} }),
}));

enableAutoUnmount(afterEach);

afterEach(resetViewport);

const MOBILE_NAV_VIEWPORT =
  '[data-slot="scroll-area-viewport"]:has([data-slot="site-header-mobile-nav"])';

describe('SiteHeader preview', () => {
  it('the mobile menu scrolls its links when the screen is too short for them', async () => {
    await page.viewport(390, 320);

    mountPreviewPage(SiteHeader);

    await userEvent.click(queryOrFail('[data-slot="site-header-menu"] button'));

    await expect
      .poll(
        () =>
          document.querySelector(MOBILE_NAV_VIEWPORT)?.checkVisibility() ??
          false,
        SETTLE,
      )
      .toBe(true);

    await pressKey(
      queryOrFail('[data-slot="site-header-mobile-nav"] a'),
      'End',
    );

    await expect
      .poll(() => {
        const viewport = queryOrFail(MOBILE_NAV_VIEWPORT);

        return (
          viewport.scrollTop > 0 &&
          viewport.getBoundingClientRect().bottom <= window.innerHeight
        );
      }, SETTLE)
      .toBe(true);
  });
});
