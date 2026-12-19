import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';

import {
  mountPreviewPage,
  queryOrFail,
  SETTLE,
  useDarkTheme,
  useLightTheme,
} from '../testing';
import LineChart from './LineChart.vue';
import { readLineSeriesChart } from './testing';

enableAutoUnmount(afterEach);

afterEach(useLightTheme);

const read = (title: string) => readLineSeriesChart('line-chart', title);

const chartSvg = (title: string) =>
  queryOrFail(`[data-slot="line-chart"][aria-label="${title}"] svg`);

describe('LineChart preview', () => {
  it('a line chart draws its axis labels, legend and formatted value axis', async () => {
    mountPreviewPage(LineChart);

    await expect
      .poll(() => read('Revenue by plan, January to June').text, SETTLE)
      .toEqual(
        expect.arrayContaining(['Jan', 'Jun', 'Starter', 'Enterprise', '$20K']),
      );

    expect(read('Conversion rate by week').text).toEqual(
      expect.arrayContaining(['W1', 'W6', '4%']),
    );
  });

  it('lines are coloured from the theme tokens, recoloured in dark mode, and not filled', async () => {
    mountPreviewPage(LineChart);

    // --chart-1 and --chart-2 from resources/css/app.css, converted from oklch.
    await expect
      .poll(() => read('Visitors by month and device').strokes, SETTLE)
      .toEqual(expect.arrayContaining(['rgb(245,74,0)', 'rgb(0,150,137)']));

    expect(read('Visitors by month and device').fills).toBe(0);

    useDarkTheme();

    await expect
      .poll(() => read('Visitors by month and device').strokes, SETTLE)
      .toEqual(expect.arrayContaining(['rgb(20,71,230)', 'rgb(0,188,125)']));

    expect(read('Visitors by month and device').strokes).not.toContain(
      'rgb(245,74,0)',
    );
  });

  it('markers show on hover only, on every point with dots, and on a point left without neighbours', async () => {
    mountPreviewPage(LineChart);

    // Signups (--chart-1) miss Wednesday and Friday, leaving Thursday alone.
    await expect
      .poll(() => read('Signups and invites by day').segments, SETTLE)
      .toMatchObject({ 'rgb(245,74,0)': 3, 'rgb(0,150,137)': 1 });

    await expect
      .poll(
        () => read('Visitors by month and device, with dots').markers,
        SETTLE,
      )
      .toHaveLength(12);

    expect(read('Signups and invites by day').markers).toHaveLength(1);
    expect(read('Visitors by month and device').markers).toEqual([]);
  });

  it('hovering a column shows each series marker, and moving away hides them again', async () => {
    mountPreviewPage(LineChart);

    await expect
      .poll(() => read('Visitors by month and device').strokes, SETTLE)
      .toEqual(expect.arrayContaining(['rgb(245,74,0)', 'rgb(0,150,137)']));

    await userEvent.hover(chartSvg('Visitors by month and device'));

    await expect
      .poll(() => read('Visitors by month and device').markers, SETTLE)
      .toHaveLength(2);

    // Move onto the chart above, off this one.
    await userEvent.hover(chartSvg('Desktop visitors by month'));

    await expect
      .poll(() => read('Visitors by month and device').markers, SETTLE)
      .toEqual([]);
  });

  it('point markers are ringed with the page background in dark mode, not white', async () => {
    mountPreviewPage(LineChart);

    await expect
      .poll(() => read('Signups and invites by day').markers, SETTLE)
      .toHaveLength(1);

    useDarkTheme();

    // Thursday's lone signups marker: dark --chart-1 inside a dark --background ring.
    await expect
      .poll(() => read('Signups and invites by day').markers, SETTLE)
      .toEqual([{ fill: 'rgb(20,71,230)', ring: 'rgb(10,10,10)' }]);
  });

  it('a loading line chart shows a skeleton and an empty one says so', async () => {
    mountPreviewPage(LineChart);

    await expect.element(page.getByText('No data').first()).toBeVisible();

    expect(
      document.querySelector(
        '[data-slot="line-chart"][aria-label="Sessions by month (loading)"][aria-busy="true"] [data-slot="skeleton"]',
      ),
    ).not.toBeNull();

    expect(
      document.querySelector(
        '[data-slot="line-chart"][aria-label="Churned accounts by month (no data)"] [data-slot="line-chart-empty"]',
      ),
    ).not.toBeNull();
  });
});
