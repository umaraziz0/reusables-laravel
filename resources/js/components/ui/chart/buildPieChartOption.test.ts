import type { PieChartOptionInput } from './buildPieChartOption';
import type { ChartTheme } from './useChartTheme';

import { describe, expect, it } from 'vite-plus/test';

import { buildPieChartOption } from './buildPieChartOption';

const theme: ChartTheme = {
  colors: [
    'rgb(1, 1, 1)',
    'rgb(2, 2, 2)',
    'rgb(3, 3, 3)',
    'rgb(4, 4, 4)',
    'rgb(5, 5, 5)',
  ],
  background: 'rgb(250, 250, 250)',
  border: 'rgb(200, 200, 200)',
  mutedForeground: 'rgb(100, 100, 100)',
  popover: 'rgb(255, 255, 255)',
  popoverForeground: 'rgb(10, 10, 10)',
};

type BrowserRow = { browser: string; visitors: number | null };

const rows: Array<BrowserRow> = [
  { browser: 'Chrome', visitors: 275 },
  { browser: 'Safari', visitors: 200 },
  { browser: 'Firefox', visitors: 25 },
];

/** Builds a chart of visitors by browser from `rows` unless overridden. */
const buildBrowserChart = (
  overrides: Partial<PieChartOptionInput<BrowserRow>> = {},
): ReturnType<typeof buildPieChartOption<BrowserRow>>['option'] =>
  buildPieChartOption({
    data: rows,
    index: 'browser',
    category: 'visitors',
    theme,
    ...overrides,
  }).option;

/** Whether a chart of `data` would have no slice to draw. */
const isEmptyChart = (data: Array<BrowserRow>): boolean =>
  buildPieChartOption({ data, index: 'browser', category: 'visitors', theme })
    .isEmpty;

describe('buildPieChartOption', () => {
  it('draws one slice per row, in order, coloured from the theme', () => {
    const [series] = buildBrowserChart().series;

    expect(series.type).toBe('pie');

    expect(series.data).toEqual([
      { name: 'Chrome', value: 275, itemStyle: { color: 'rgb(1, 1, 1)' } },
      { name: 'Safari', value: 200, itemStyle: { color: 'rgb(2, 2, 2)' } },
      { name: 'Firefox', value: 25, itemStyle: { color: 'rgb(3, 3, 3)' } },
    ]);
  });

  it('leaves out a row whose value is missing, zero or negative, keeping colours by row', () => {
    const [series] = buildBrowserChart({
      data: [
        { browser: 'Chrome', visitors: 275 },
        { browser: 'Safari', visitors: null },
        { browser: 'Firefox', visitors: 0 },
        { browser: 'Edge', visitors: -4 },
        { browser: 'Other', visitors: 90 },
      ],
    }).series;

    expect(series.data).toEqual([
      { name: 'Chrome', value: 275, itemStyle: { color: 'rgb(1, 1, 1)' } },
      { name: 'Other', value: 90, itemStyle: { color: 'rgb(5, 5, 5)' } },
    ]);
  });

  it('takes slice colours from colors, and from the theme past its end', () => {
    const [series] = buildBrowserChart({ colors: ['rgb(9, 9, 9)'] }).series;

    expect(series.data.map((slice) => slice.itemStyle.color)).toEqual([
      'rgb(9, 9, 9)',
      'rgb(2, 2, 2)',
      'rgb(3, 3, 3)',
    ]);
  });

  it('draws a donut by default, or a full pie, with slices parted by the background and no labels', () => {
    const [donut] = buildBrowserChart().series;
    const [pie] = buildBrowserChart({ variant: 'pie' }).series;

    expect(donut).toMatchObject({
      radius: ['60%', '85%'],
      itemStyle: { borderColor: 'rgb(250, 250, 250)', borderWidth: 2 },
      label: { show: false },
      labelLine: { show: false },
    });

    expect(pie.radius).toEqual([0, '85%']);
  });

  it('sits above the legend, and fills the box without one', () => {
    const withLegend = buildBrowserChart();
    const withoutLegend = buildBrowserChart({ showLegend: false });

    expect(withLegend.series[0].bottom).toBe(32);
    expect(withoutLegend.series[0].bottom).toBe(0);
    expect(withLegend.legend).toMatchObject({ show: true });
    expect(withoutLegend.legend).toMatchObject({ show: false });
  });

  it('keeps every slice drawn when a legend entry is clicked', () => {
    expect(buildBrowserChart().legend).toMatchObject({ selectedMode: false });
  });

  it('shows the formatted value and its share of the slices drawn in the tooltip', () => {
    const [series] = buildBrowserChart({
      data: [...rows, { browser: 'Edge', visitors: null }],
      valueFormat: { style: 'currency', currency: 'USD' },
    }).series;

    // 275 + 200 + 25 = 500 visitors in the slices drawn.
    expect(series.tooltip.valueFormatter(275, 0)).toBe('$275.00 (55%)');
    expect(series.tooltip.valueFormatter(25, 2)).toBe('$25.00 (5%)');
  });

  it('rounds the share to one decimal place', () => {
    const [series] = buildBrowserChart({
      data: [
        { browser: 'Chrome', visitors: 1 },
        { browser: 'Safari', visitors: 2 },
      ],
    }).series;

    expect(series.tooltip.valueFormatter(1, 0)).toBe('1 (33.3%)');
  });

  it('reports a chart empty when no row has a value to draw', () => {
    expect(isEmptyChart(rows)).toBe(false);
    expect(isEmptyChart([])).toBe(true);
    expect(isEmptyChart([{ browser: 'Chrome', visitors: 0 }])).toBe(true);
  });
});
