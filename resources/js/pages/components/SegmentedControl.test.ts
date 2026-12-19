import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import SegmentedControl from './SegmentedControl.vue';
import { mountPreviewPage, queryOrFail, SETTLE } from './testing';

enableAutoUnmount(afterEach);

describe('SegmentedControl preview', () => {
  it('the indicator covers the checked item after it moves', async () => {
    mountPreviewPage(SegmentedControl);

    const range = page.getByRole('radiogroup', { name: 'Range' });

    await range.getByRole('radio', { name: 'Month' }).click();

    const offsets = () => {
      const control = range.element();

      const item = queryOrFail(
        '[role="radio"][aria-checked="true"]',
        control,
      ).getBoundingClientRect();

      const indicator = queryOrFail(
        '[data-slot="segmented-control-indicator"]',
        control,
      ).getBoundingClientRect();

      return Math.max(
        Math.abs(indicator.left - item.left),
        Math.abs(indicator.width - item.width),
        Math.abs(indicator.top - item.top),
        Math.abs(indicator.height - item.height),
      );
    };

    // The indicator slides to the item, so wait for it to settle.
    await expect.poll(offsets, SETTLE).toBeLessThan(1);
  });
});
