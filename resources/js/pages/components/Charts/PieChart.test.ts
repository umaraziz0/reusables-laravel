import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';

import {
  mountPreviewPage,
  queryOrFail,
  SETTLE,
  useDarkTheme,
  useLightTheme,
} from '../testing';
import PieChart from './PieChart.vue';
import { chartOf, chartText } from './testing';

enableAutoUnmount(afterEach);

afterEach(useLightTheme);

/** Slices carry a 2px ring; legend icons carry none. */
const slicesOf = (chart: Element): Array<SVGPathElement> =>
  [...chart.querySelectorAll<SVGPathElement>('svg path')].filter(
    (path) => path.getAttribute('stroke-width') === '2',
  );

/** Reads the pie chart's legend text and the fill and ring of each slice. */
const readPieChart = (title: string) => {
  const chart = chartOf('pie-chart', title);

  return {
    text: chartText(chart),
    slices: slicesOf(chart).map((path) => ({
      fill: path.getAttribute('fill'),
      ring: path.getAttribute('stroke'),
    })),
  };
};

/** The text of every tooltip ECharts shows. */
const visibleTooltips = (): string =>
  [...document.querySelectorAll<HTMLElement>('div')]
    .flatMap((element) =>
      element.style.zIndex === '9999999' && element.style.display !== 'none'
        ? [element.innerText.replaceAll(/\s+/g, ' ').trim()]
        : [],
    )
    .join(' / ');

/**
 * Moves the mouse onto the chart's first slice, at a point between its outer
 * and inner edges.
 */
const hoverFirstSlice = (title: string): void => {
  const chart = chartOf('pie-chart', title);

  chart.scrollIntoView({ block: 'center' });

  const [slice] = slicesOf(chart);

  if (!slice) {
    throw new Error(`"${title}" has no slices to hover.`);
  }

  const length = slice.getTotalLength();
  const outer = slice.getPointAtLength(length * 0.25);
  const inner = slice.getPointAtLength(length * 0.75);
  const box = queryOrFail('svg', chart).getBoundingClientRect();
  const x = box.left + (outer.x + inner.x) / 2;
  const y = box.top + (outer.y + inner.y) / 2;

  document
    .elementFromPoint(x, y)
    ?.dispatchEvent(
      new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y }),
    );
};

describe('PieChart preview', () => {
  it('a donut draws one slice per row in the theme colours, recoloured in dark mode', async () => {
    mountPreviewPage(PieChart);

    // --chart-1 to --chart-5 and --background from resources/css/app.css, converted from oklch.
    await expect
      .poll(() => readPieChart('Visitors by browser'), SETTLE)
      .toEqual({
        text: ['Chrome', 'Safari', 'Firefox', 'Edge', 'Other'],
        slices: [
          { fill: 'rgb(245,74,0)', ring: 'rgb(255,255,255)' },
          { fill: 'rgb(0,150,137)', ring: 'rgb(255,255,255)' },
          { fill: 'rgb(16,78,100)', ring: 'rgb(255,255,255)' },
          { fill: 'rgb(255,185,0)', ring: 'rgb(255,255,255)' },
          { fill: 'rgb(254,154,0)', ring: 'rgb(255,255,255)' },
        ],
      });

    useDarkTheme();

    await expect
      .poll(() => readPieChart('Visitors by browser').slices[0], SETTLE)
      .toEqual({ fill: 'rgb(20,71,230)', ring: 'rgb(10,10,10)' });
  });

  it('custom colours replace the theme colours, and rows without a value get no slice', async () => {
    mountPreviewPage(PieChart);

    // --chart-3, --chart-4 and --chart-5. Opera (null) and Brave (0) are left out.
    await expect
      .poll(
        () =>
          readPieChart('Revenue by plan, custom colours').slices.map(
            (slice) => slice.fill,
          ),
        SETTLE,
      )
      .toEqual(['rgb(16,78,100)', 'rgb(255,185,0)', 'rgb(254,154,0)']);

    const gappy = readPieChart('Visitors by browser, with gaps');

    expect(gappy.text).toEqual(['Chrome', 'Safari', 'Firefox']);
    expect(gappy.slices).toHaveLength(3);
  });

  it('hovering a slice shows its value and share of the whole', async () => {
    mountPreviewPage(PieChart);

    await expect
      .poll(() => readPieChart('Revenue by plan').slices.length, SETTLE)
      .toBeGreaterThan(0);

    // Starter is $6,300 of $42,800.
    await expect
      .poll(() => {
        hoverFirstSlice('Revenue by plan');

        return visibleTooltips();
      }, SETTLE)
      .toBe('Starter $6,300.00 (14.7%)');
  });

  it('a loading pie chart shows a skeleton and an empty one says so', async () => {
    mountPreviewPage(PieChart);

    await expect.element(page.getByText('No data').first()).toBeVisible();

    expect(
      document.querySelector(
        '[data-slot="pie-chart"][aria-label="Sessions by device (loading)"][aria-busy="true"] [data-slot="skeleton"]',
      ),
    ).not.toBeNull();

    expect(
      document.querySelector(
        '[data-slot="pie-chart"][aria-label="Churned accounts by reason (no data)"] [data-slot="pie-chart-empty"]',
      ),
    ).not.toBeNull();
  });
});
