import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import Pagination from './Pagination.vue';
import {
  mountPreviewPage,
  resetViewport,
  sectionTitled,
  SETTLE,
} from './testing';

enableAutoUnmount(afterEach);

afterEach(resetViewport);

const mountPage = () => mountPreviewPage(Pagination);

/**
 * The visible controls of the example with the given heading, each as its
 * aria-label, its text, or "…" for an ellipsis, and how many lines they span.
 */
const visibleLayoutOf = (heading: string) => {
  const items = [
    ...sectionTitled(heading).querySelectorAll<HTMLElement>('nav li'),
  ].filter((item) => item.checkVisibility());

  const controls = items.map((item) => {
    const control = item.firstElementChild;

    return (
      control?.getAttribute('aria-label') ??
      (control?.textContent.trim() || '…')
    );
  });

  return {
    controls,
    lines: new Set(items.map((item) => item.offsetTop)).size,
  };
};

describe('Pagination preview', () => {
  it.each([
    {
      heading: 'With first and last',
      controls: ['First page', 'Previous page', '10', 'Next page', 'Last page'],
    },
    {
      heading: 'Show edges with more siblings',
      controls: ['Previous page', '25', 'Next page'],
    },
  ])(
    'on a phone, "$heading" shows only the steps and the current page on one line',
    async ({ heading, controls }) => {
      await page.viewport(390, 844);

      mountPage();

      await expect
        .poll(() => visibleLayoutOf(heading), SETTLE)
        .toEqual({ controls, lines: 1 });
    },
  );

  it('on a wide screen, pagination shows every page link and ellipsis', async () => {
    await page.viewport(1280, 800);

    mountPage();

    await expect
      .poll(() => visibleLayoutOf('Show edges with more siblings'), SETTLE)
      .toEqual({
        controls: [
          'Previous page',
          '1',
          '…',
          '23',
          '24',
          '25',
          '26',
          '27',
          '…',
          '50',
          'Next page',
        ],
        lines: 1,
      });
  });
});
