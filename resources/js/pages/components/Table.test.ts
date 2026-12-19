import type { LengthAwarePaginator } from '@/types/api/Pagination';

import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import Table from './Table.vue';
import {
  pressKey,
  queryOrFail,
  resetViewport,
  sectionTitled,
  SETTLE,
} from './testing';

enableAutoUnmount(afterEach);

afterEach(resetViewport);

/** An empty first page, as the server sends when there are no invoices. */
const invoices: LengthAwarePaginator<never> = {
  data: [],
  current_page: 1,
  from: null,
  to: null,
  last_page: 1,
  per_page: 10,
  total: 0,
  path: '/components/table',
  links: [],
  first_page_url: '/components/table?page=1',
  last_page_url: '/components/table?page=1',
  next_page_url: null,
  prev_page_url: null,
};

describe('Table preview', () => {
  it('a table wider than its container scrolls sideways with the keyboard', async () => {
    await page.viewport(320, 800);

    // The page's props come from the server, which the preview helper leaves out.
    mount(Table, {
      props: { invoices },
      attachTo: document.body,
      global: { stubs: { Head: true } },
    });

    // Without the app's layout around it, this is the example that overflows
    // a phone screen.
    const viewport = queryOrFail(
      '[data-slot="scroll-area-viewport"]:has([data-slot="table"])',
      sectionTitled('With footer and badges'),
    );

    // The viewport joins the tab order once it has measured that it overflows.
    await expect
      .poll(() => viewport.getAttribute('tabindex'), SETTLE)
      .toBe('0');

    await pressKey(viewport, 'ArrowRight');

    await expect.poll(() => viewport.scrollLeft, SETTLE).toBeGreaterThan(0);

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  });
});
