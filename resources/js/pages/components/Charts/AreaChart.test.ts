import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import {
  mountPreviewPage,
  SETTLE,
  useDarkTheme,
  useLightTheme,
} from '../testing';
import AreaChart from './AreaChart.vue';
import { readLineSeriesChart } from './testing';

enableAutoUnmount(afterEach);

afterEach(useLightTheme);

const read = (title: string) => readLineSeriesChart('area-chart', title);

describe('AreaChart preview', () => {
  it('an area chart draws its axis labels, legend and formatted value axis', async () => {
    mountPreviewPage(AreaChart);

    await expect
      .poll(() => read('Revenue by month and plan').text, SETTLE)
      .toEqual(
        expect.arrayContaining(['Jan', 'Jun', 'Starter', 'Enterprise', '$40K']),
      );

    expect(read('Conversion rate by week').text).toEqual(
      expect.arrayContaining(['W1', 'W6', '4%']),
    );
  });

  it('lines are coloured from the theme tokens and recoloured in dark mode', async () => {
    mountPreviewPage(AreaChart);

    // --chart-1 and --chart-2 from resources/css/app.css, converted from oklch.
    await expect
      .poll(() => read('Visitors by month and device').strokes, SETTLE)
      .toEqual(expect.arrayContaining(['rgb(245,74,0)', 'rgb(0,150,137)']));

    useDarkTheme();

    await expect
      .poll(() => read('Visitors by month and device').strokes, SETTLE)
      .toEqual(expect.arrayContaining(['rgb(20,71,230)', 'rgb(0,188,125)']));

    expect(read('Visitors by month and device').strokes).not.toContain(
      'rgb(245,74,0)',
    );
  });

  it('a loading area chart shows a skeleton and an empty one says so', async () => {
    mountPreviewPage(AreaChart);

    await expect.element(page.getByText('No data').first()).toBeVisible();

    expect(
      document.querySelector(
        '[data-slot="area-chart"][aria-label="Sessions by month (loading)"][aria-busy="true"] [data-slot="skeleton"]',
      ),
    ).not.toBeNull();

    expect(
      document.querySelector(
        '[data-slot="area-chart"][aria-label="Churned accounts by month (no data)"] [data-slot="area-chart-empty"]',
      ),
    ).not.toBeNull();
  });
});
