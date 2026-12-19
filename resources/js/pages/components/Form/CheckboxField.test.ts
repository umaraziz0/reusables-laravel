import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import { mountPreviewPage, queryOrFail } from '../testing';
import CheckboxField from './CheckboxField.vue';

enableAutoUnmount(afterEach);

afterEach(() => {
  history.replaceState(null, '', location.pathname + location.search);
});

describe('CheckboxField preview', () => {
  it('checkbox field follows a link in its label without toggling the box', async () => {
    mountPreviewPage(CheckboxField);

    const link = queryOrFail('a[href="#terms-of-service"]');
    const label = link.closest('label');

    const box = page.elementLocator(
      queryOrFail(
        '[aria-checked]',
        link.closest('[data-slot="field"]') ?? document,
      ),
    );

    // Press the label element itself, because a click at its centre lands on the link.
    label?.click();

    await expect.element(box).toHaveAttribute('aria-checked', 'true');

    await page.elementLocator(link).click();

    await expect.element(box).toHaveAttribute('aria-checked', 'true');

    expect(location.hash).toBe('#terms-of-service');
  });
});
