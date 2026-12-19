import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import {
  mountPreviewPage,
  SETTLE,
  useDarkTheme,
  useLightTheme,
} from '../testing';
import BarChart from './BarChart.vue';
import { chartOf, chartText } from './testing';

enableAutoUnmount(afterEach);

afterEach(useLightTheme);

/** Reads the bar chart's text and the fill of each bar the SVG renderer drew. */
const readBarChart = (title: string) => {
  const chart = chartOf('bar-chart', title);

  return {
    text: chartText(chart),
    fills: [
      ...new Set(
        [...chart.querySelectorAll('svg path')].flatMap((path) => {
          const fill = path.getAttribute('fill');

          return fill?.startsWith('rgb') ? [fill] : [];
        }),
      ),
    ],
  };
};

describe('BarChart preview', () => {
  it('a bar chart draws its axis labels, legend and formatted value axis', async () => {
    mountPreviewPage(BarChart);

    await expect
      .poll(() => readBarChart('Revenue and costs by month').text, SETTLE)
      .toEqual(
        expect.arrayContaining(['Jan', 'Jun', 'Revenue', 'Costs', '$30K']),
      );

    expect(readBarChart('Conversion rate by channel').text).toEqual(
      expect.arrayContaining(['Search', 'Referral', '0%', '6%']),
    );
  });

  it("data labels show each bar's formatted value", async () => {
    mountPreviewPage(BarChart);

    await expect
      .poll(
        () => readBarChart('Visits by traffic source, labelled').text,
        SETTLE,
      )
      .toEqual(expect.arrayContaining(['4,820', '760']));

    expect(readBarChart('Visits by traffic source').text).not.toContain(
      '4,820',
    );
  });

  it('bars are coloured from the theme tokens and recoloured in dark mode', async () => {
    mountPreviewPage(BarChart);

    // --chart-1 and --chart-2 from resources/css/app.css, converted from oklch.
    await expect
      .poll(() => readBarChart('Revenue and costs by month').fills, SETTLE)
      .toEqual(expect.arrayContaining(['rgb(245,74,0)', 'rgb(0,150,137)']));

    useDarkTheme();

    await expect
      .poll(() => readBarChart('Revenue and costs by month').fills, SETTLE)
      .toEqual(expect.arrayContaining(['rgb(20,71,230)', 'rgb(0,188,125)']));

    expect(readBarChart('Revenue and costs by month').fills).not.toContain(
      'rgb(245,74,0)',
    );
  });

  it('a loading bar chart shows a skeleton and an empty one says so', async () => {
    mountPreviewPage(BarChart);

    await expect.element(page.getByText('No data').first()).toBeVisible();

    const loading = chartOf('bar-chart', 'Orders by month (loading)');

    expect({
      busy: loading.getAttribute('aria-busy'),
      skeleton: loading.querySelector('[data-slot="skeleton"]') !== null,
      svg: loading.querySelector('svg') !== null,
    }).toEqual({ busy: 'true', skeleton: true, svg: false });

    // Screen readers read only an image's label, so the empty state is in it.
    expect(
      chartOf('bar-chart', 'Refunds by month (no data)').querySelector(
        '[data-slot="bar-chart-empty"]',
      ),
    ).not.toBeNull();
  });
});
