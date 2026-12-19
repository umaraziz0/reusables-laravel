import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';

import { mountPreviewPage, queryOrFail } from '../testing';
import DatePickerField from './DatePickerField.vue';
import DateRangePickerField from './DateRangePickerField.vue';

enableAutoUnmount(afterEach);

/** The ISO dates of the first open calendar grid's days in its own month. */
const openMonthDays = (): Array<string> =>
  [
    ...queryOrFail(
      '[data-slot="date-picker-content"] [data-slot="calendar-grid"]',
    ).querySelectorAll<HTMLElement>(
      '[data-slot="calendar-day"]:not([data-outside]):not([data-disabled])',
    ),
  ].map((day) => day.dataset.value ?? '');

const isCalendarOpen = (): boolean =>
  document.querySelector('[data-slot="date-picker-content"]') !== null;

const pickDay = (value: string): Promise<void> =>
  page
    .elementLocator(
      queryOrFail(`[data-slot="calendar-day"][data-value="${value}"]`),
    )
    .click();

describe('DatePickerField preview', () => {
  it('date picker field picks a day from the calendar and shows it in the input', async () => {
    mountPreviewPage(DatePickerField);

    await page
      .elementLocator(
        queryOrFail('#due_date ~ div [data-slot="date-picker-trigger"]'),
      )
      .click();

    await expect.poll(isCalendarOpen).toBe(true);

    const picked = openMonthDays()[9];

    await pickDay(picked);

    await expect.poll(isCalendarOpen).toBe(false);

    await expect
      .element(page.getByText(`Current value: ${picked}`))
      .toBeVisible();

    expect(queryOrFail<HTMLInputElement>('#due_date').value).not.toBe('');
  });

  it('date picker field masks typed keys to DD/MM/YYYY and commits the date', async () => {
    mountPreviewPage(DatePickerField);

    const input = queryOrFail<HTMLInputElement>('#due_date');

    await userEvent.type(input, '16');

    expect(input.value).toBe('16/');

    await userEvent.keyboard('{Backspace}');

    expect(input.value).toBe('16');

    await userEvent.type(input, 'a10x2026');

    expect(input.value).toBe('16/10/2026');

    await userEvent.keyboard('{Enter}');

    await expect
      .element(page.getByText('Current value: 2026-10-16'))
      .toBeVisible();
  });

  it('date range picker field picks a start and an end day', async () => {
    mountPreviewPage(DateRangePickerField);

    await page
      .elementLocator(queryOrFail('[data-slot="date-picker-trigger"]'))
      .click();

    await expect.poll(isCalendarOpen).toBe(true);

    const days = openMonthDays();
    const [start, end] = [days[4], days[8]];

    await pickDay(start);

    expect(isCalendarOpen()).toBe(true);

    await pickDay(end);

    await expect.poll(isCalendarOpen).toBe(false);

    await expect
      .element(page.getByText(`Current value: ${start} → ${end}`))
      .toBeVisible();
  });
});
