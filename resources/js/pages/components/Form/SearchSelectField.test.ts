import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';

import { mountPreviewPage, queryOrFail, SETTLE } from '../testing';
import SearchSelectField from './SearchSelectField.vue';

enableAutoUnmount(afterEach);

const listViewport = (): HTMLElement =>
  queryOrFail(
    '[data-slot="combobox-content"] [data-slot="scroll-area-viewport"]',
  );

/** Counts the options drawn inside the open list's visible area. */
const visibleOptionCount = (): number => {
  const bounds = listViewport().getBoundingClientRect();

  return [...listViewport().querySelectorAll('[role="option"]')].filter(
    (option) => {
      const box = option.getBoundingClientRect();

      return box.bottom > bounds.top && box.top < bounds.bottom;
    },
  ).length;
};

const renderedOptionCount = (): number =>
  document.querySelectorAll('[role="option"]').length;

/** Opens the field whose trigger has the given id. */
const open = (id: string): Promise<void> =>
  page.elementLocator(queryOrFail(`#${id}`)).click();

const textOf = (selector: string): string =>
  document.querySelector(selector)?.textContent?.trim() ?? '';

describe('SearchSelectField preview', () => {
  it('search select field opens a large list at the selected item and selects a filtered match', async () => {
    mountPreviewPage(SearchSelectField);

    await open('item');

    await expect
      .poll(() => textOf('[role="option"][aria-selected="true"]'), SETTLE)
      .toContain('Item 004201');

    expect(
      queryOrFail('[role="option"][aria-selected="true"]').getAttribute(
        'aria-setsize',
      ),
    ).toBe('10000');

    expect(renderedOptionCount()).toBeLessThan(100);

    await userEvent.keyboard('000999');

    await userEvent.keyboard('{Enter}');

    await expect.poll(() => textOf('#item'), SETTLE).toContain('Item 000999');
  });

  it('search select field chooses a clicked option and shows its label', async () => {
    mountPreviewPage(SearchSelectField);

    await open('country');

    await page.getByRole('option', { name: 'Brazil' }).click();

    await expect.poll(() => textOf('#country'), SETTLE).toContain('Brazil');

    await expect.element(page.getByText('Current value: Brazil')).toBeVisible();
  });

  it('search select field fills the list again when reopened after a dismissed search', async () => {
    mountPreviewPage(SearchSelectField);

    await open('country');

    await expect
      .poll(
        () => document.querySelector('[role="option"][aria-posinset="1"]'),
        SETTLE,
      )
      .not.toBeNull();

    const firstOpen = visibleOptionCount();

    await userEvent.keyboard('ra');

    await userEvent.keyboard('{Escape}');

    await expect.poll(renderedOptionCount, SETTLE).toBe(0);

    await open('country');

    await expect
      .poll(() => textOf('[role="option"][aria-posinset="1"]'), SETTLE)
      .toContain('Australia');

    expect(firstOpen).toBeGreaterThanOrEqual(8);

    await expect.poll(visibleOptionCount, SETTLE).toBe(firstOpen);
  });

  it('search select field renders only the rows near the top of a long list', async () => {
    mountPreviewPage(SearchSelectField);

    await open('large_item');

    await expect
      .poll(() => textOf('[role="option"][aria-posinset="1"]'), SETTLE)
      .toContain('Item 000001');

    expect(
      queryOrFail('[role="option"][aria-posinset="1"]').getAttribute(
        'aria-setsize',
      ),
    ).toBe('100000');

    expect(renderedOptionCount()).toBeLessThan(30);
    expect(visibleOptionCount()).toBeGreaterThanOrEqual(8);
  });

  it('search select field scrolls its list with a themed scrollbar that Tab skips', async () => {
    mountPreviewPage(SearchSelectField);

    await open('large_item');

    await expect
      .poll(() => textOf('[role="option"][aria-posinset="1"]'), SETTLE)
      .toContain('Item 000001');

    await userEvent.hover(queryOrFail('[role="option"][aria-posinset="2"]'));

    await expect
      .poll(
        () =>
          document.querySelector(
            '[data-slot="combobox-content"] [data-slot="scroll-area-scrollbar"][data-visible]',
          ),
        SETTLE,
      )
      .not.toBeNull();

    expect(listViewport().tabIndex).toBe(-1);

    await userEvent.keyboard('{ArrowDown>15/}');

    await expect
      .poll(() => {
        const viewport = listViewport().getBoundingClientRect();

        const highlighted = queryOrFail(
          '[role="option"][data-highlighted]',
        ).getBoundingClientRect();

        return (
          highlighted.top >= viewport.top &&
          highlighted.bottom <= viewport.bottom &&
          listViewport().scrollTop > 0
        );
      }, SETTLE)
      .toBe(true);
  });
});
