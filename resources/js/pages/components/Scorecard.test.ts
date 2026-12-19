import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import Scorecard from './Scorecard.vue';
import { mountPreviewPage, queryOrFail } from './testing';

enableAutoUnmount(afterEach);

const textOf = (element: Element | null): string =>
  element?.textContent?.replaceAll(/\s+/g, ' ').trim() ?? '';

/** The scorecard whose title is the given text. */
const scorecardTitled = (title: string): Element => {
  const card = [...document.querySelectorAll('[data-slot="scorecard"]')].find(
    (scorecard) => textOf(scorecard.querySelector('dt')) === title,
  );

  if (!card) {
    throw new Error(`No scorecard titled "${title}".`);
  }

  return card;
};

describe('Scorecard preview', () => {
  it('scorecards show their title and formatted number', async () => {
    mountPreviewPage(Scorecard);

    for (const text of [
      'Total users',
      '12,480',
      '$48,215.50',
      '18.4%',
      '1.2M',
    ]) {
      await expect.element(page.getByText(text).first()).toBeVisible();
    }
  });

  it('a trend shows a signed change coloured by whether it is good', () => {
    mountPreviewPage(Scorecard);

    const trends = [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="scorecard-trend"]',
      ),
    ].map((trend) => [
      textOf(
        trend.closest('[data-slot="scorecard"]')?.querySelector('dt') ?? null,
      ),
      textOf(trend),
      trend.dataset.direction,
      trend.dataset.sentiment,
    ]);

    expect(trends).toEqual([
      ['Monthly revenue', '+12.5% vs last month', 'up', 'positive'],
      ['Active users', '-4.2% vs last week', 'down', 'negative'],
      ['Avg. response time', '-8% vs last week', 'down', 'positive'],
      ['Signups', '0% vs yesterday', 'flat', 'neutral'],
      ['Recurring revenue', '+3.1% vs last quarter', 'up', 'positive'],
    ]);
  });

  it('a scorecard shows its description', async () => {
    mountPreviewPage(Scorecard);

    await expect
      .element(page.getByText('Billed across 312 active plans'))
      .toBeVisible();
  });

  it('a loading scorecard keeps its title and shows skeletons instead of its data', () => {
    mountPreviewPage(Scorecard);

    const card = scorecardTitled('Net revenue');

    expect({
      busy: card.getAttribute('aria-busy'),
      skeletons: card.querySelectorAll('[data-slot="skeleton"]').length,
      value: textOf(queryOrFail('[data-slot="scorecard-value"]', card)),
      trend: card.querySelector('[data-slot="scorecard-trend"]') !== null,
      description:
        card.querySelector('[data-slot="scorecard-description"]') !== null,
    }).toEqual({
      busy: 'true',
      skeletons: 3,
      value: 'Loading',
      trend: false,
      description: false,
    });
  });
});
