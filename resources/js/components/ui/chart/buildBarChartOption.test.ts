import type { BarChartOptionInput } from './buildBarChartOption';
import type { ChartTheme } from './useChartTheme';

import { describe, expect, it } from 'vite-plus/test';

import { buildBarChartOption } from './buildBarChartOption';

const theme: ChartTheme = {
  colors: [
    'rgb(1, 1, 1)',
    'rgb(2, 2, 2)',
    'rgb(3, 3, 3)',
    'rgb(4, 4, 4)',
    'rgb(5, 5, 5)',
  ],
  border: 'rgb(200, 200, 200)',
  mutedForeground: 'rgb(100, 100, 100)',
  popover: 'rgb(255, 255, 255)',
  popoverForeground: 'rgb(10, 10, 10)',
};

const rows = [
  { month: 'Jan', revenue: 1200, costs: 800 },
  { month: 'Feb', revenue: 1500, costs: 900 },
];

type RevenueRow = (typeof rows)[number];

/** Builds a chart of `rows` by month, plotting revenue unless overridden. */
const buildRevenueChart = (
  overrides: Partial<BarChartOptionInput<RevenueRow>> = {},
): ReturnType<typeof buildBarChartOption<RevenueRow>> =>
  buildBarChartOption({
    data: rows,
    index: 'month',
    categories: ['revenue'],
    theme,
    ...overrides,
  });

/** The vertical chart's value axis, narrowed from the axis union. */
const valueAxisOf = (
  option: ReturnType<typeof buildBarChartOption<RevenueRow>>,
): Extract<typeof option.yAxis, { type: 'value' }> => {
  const axis = option.yAxis;

  if (axis.type !== 'value') {
    throw new Error('Expected a vertical chart with a value y-axis.');
  }

  return axis;
};

describe('buildBarChartOption', () => {
  it('plots one bar series per category against the index column', () => {
    const option = buildBarChartOption({
      data: rows,
      index: 'month',
      categories: ['revenue', { key: 'costs', label: 'Costs' }],
      theme,
    });

    expect(option.xAxis).toMatchObject({
      type: 'category',
      data: ['Jan', 'Feb'],
    });

    expect(option.yAxis).toMatchObject({ type: 'value' });

    expect(option.series).toMatchObject([
      {
        type: 'bar',
        name: 'revenue',
        data: [1200, 1500],
        itemStyle: { color: 'rgb(1, 1, 1)' },
      },
      {
        type: 'bar',
        name: 'Costs',
        data: [800, 900],
        itemStyle: { color: 'rgb(2, 2, 2)' },
      },
    ]);
  });

  it('repeats the theme colours after the fifth series unless a category sets its own', () => {
    const option = buildBarChartOption({
      data: [{ day: 'Mon', a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7 }],
      index: 'day',
      categories: [
        'a',
        'b',
        'c',
        'd',
        'e',
        'f',
        { key: 'g', color: 'rgb(9, 9, 9)' },
      ],
      theme,
    });

    expect(option.series.map((series) => series.itemStyle.color)).toEqual([
      'rgb(1, 1, 1)',
      'rgb(2, 2, 2)',
      'rgb(3, 3, 3)',
      'rgb(4, 4, 4)',
      'rgb(5, 5, 5)',
      'rgb(1, 1, 1)',
      'rgb(9, 9, 9)',
    ]);
  });

  it('rounds the top of every bar, or only the top segment of a stack', () => {
    expect(
      buildRevenueChart({ categories: ['revenue', 'costs'] }).series,
    ).toMatchObject([
      { stack: undefined, itemStyle: { borderRadius: [4, 4, 0, 0] } },
      { stack: undefined, itemStyle: { borderRadius: [4, 4, 0, 0] } },
    ]);

    expect(
      buildRevenueChart({ categories: ['revenue', 'costs'], stacked: true })
        .series,
    ).toMatchObject([
      { stack: 'total', itemStyle: { borderRadius: 0 } },
      { stack: 'total', itemStyle: { borderRadius: [4, 4, 0, 0] } },
    ]);
  });

  it('lays the bars out horizontally, rounding their right ends', () => {
    const option = buildRevenueChart({ horizontal: true });

    expect(option.yAxis).toMatchObject({
      type: 'category',
      data: ['Jan', 'Feb'],
    });

    expect(option.xAxis).toMatchObject({ type: 'value' });

    expect(option.series).toMatchObject([
      { itemStyle: { borderRadius: [0, 4, 4, 0] } },
    ]);
  });

  it('shortens value axis labels and keeps the currency style', () => {
    const { formatter } = valueAxisOf(
      buildRevenueChart({
        valueFormat: { style: 'currency', currency: 'USD' },
      }),
    ).axisLabel;

    expect(formatter(50_000)).toBe('$50K');
    expect(formatter(2_500_000)).toBe('$2.5M');
    expect(formatter(0)).toBe('$0');
  });

  it('lists every series in the tooltip with its full value and an escaped label', () => {
    const option = buildRevenueChart({
      categories: [{ key: 'revenue', label: '<b>Revenue</b>' }],
      valueFormat: { style: 'currency', currency: 'USD' },
    });

    const html = option.tooltip.formatter([
      {
        name: 'Jan & Feb',
        seriesName: '<b>Revenue</b>',
        value: 48_215.5,
        color: 'rgb(1, 1, 1)',
      },
    ]);

    expect(html).toContain('Jan &amp; Feb');
    expect(html).toContain('&lt;b&gt;Revenue&lt;/b&gt;');
    expect(html).not.toContain('<b>');
    expect(html).toContain('$48,215.50');
    expect(html).toContain('background:rgb(1, 1, 1)');
  });

  it('shows the legend, tooltip and grid lines unless they are turned off', () => {
    const shown = buildRevenueChart();

    expect([
      shown.legend.show,
      shown.tooltip.show,
      valueAxisOf(shown).splitLine.show,
    ]).toEqual([true, true, true]);

    const hidden = buildRevenueChart({
      showLegend: false,
      showTooltip: false,
      showGrid: false,
    });

    expect([
      hidden.legend.show,
      hidden.tooltip.show,
      valueAxisOf(hidden).splitLine.show,
    ]).toEqual([false, false, false]);
  });

  it('turns animation off when reduced motion is requested', () => {
    expect(buildRevenueChart({ reducedMotion: true }).animation).toBe(false);
    expect(buildRevenueChart({ reducedMotion: false }).animation).toBe(true);
  });

  it('merges the option override over the built option', () => {
    const option = buildBarChartOption({
      data: rows,
      index: 'month',
      categories: ['revenue'],
      theme,
      option: { grid: { top: 40 }, legend: { left: 'left' } },
    });

    expect(option.grid).toMatchObject({ top: 40, left: 0 });
    expect(option.legend).toMatchObject({ left: 'left', show: true });
  });

  it('labels each bar with its formatted value only when asked', () => {
    expect(buildRevenueChart().series[0].label).toMatchObject({ show: false });

    const option = buildRevenueChart({
      showLabels: true,
      valueFormat: { style: 'currency', currency: 'USD' },
    });

    const { label } = option.series[0];

    expect(label).toMatchObject({ show: true, position: 'top' });
    expect(label.formatter({ value: 23_700 })).toBe('$23,700.00');
  });

  it('places labels at the bar end, or inside stacked segments without zeros', () => {
    expect(
      buildRevenueChart({ showLabels: true, horizontal: true }).series[0].label,
    ).toMatchObject({ position: 'right' });

    const { label } = buildRevenueChart({
      showLabels: true,
      stacked: true,
    }).series[0];

    expect(label).toMatchObject({ position: 'inside' });
    expect(label.formatter({ value: 0 })).toBe('');
    expect(label.formatter({ value: 12 })).toBe('12');
  });

  it('merges override series into the built series by position', () => {
    const option = buildRevenueChart({
      categories: ['revenue', 'costs'],
      option: { series: [{}, { type: 'bar', label: { show: true } }] },
    });

    expect(option.series).toMatchObject([
      { name: 'revenue', data: [1200, 1500], label: { show: false } },
      {
        name: 'costs',
        data: [800, 900],
        itemStyle: { color: 'rgb(2, 2, 2)' },
        label: { show: true },
      },
    ]);
  });

  it('merges a single override series into the first series, as ECharts does', () => {
    const option = buildRevenueChart({
      categories: ['revenue', 'costs'],
      option: { series: { type: 'bar', label: { show: true } } },
    });

    expect(option.series).toMatchObject([
      { name: 'revenue', data: [1200, 1500], label: { show: true } },
      { name: 'costs', data: [800, 900], label: { show: false } },
    ]);
  });
});
