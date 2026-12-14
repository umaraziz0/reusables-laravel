import type { AreaChartOptionInput } from './buildAreaChartOption';
import type { ChartTheme } from './useChartTheme';

import { describe, expect, it } from 'vite-plus/test';

import { buildAreaChartOption } from './buildAreaChartOption';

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

type VisitsRow = { month: string; desktop: number | null; mobile?: number };

/** February has no desktop value and no mobile value; March has a real zero. */
const gappyRows: Array<VisitsRow> = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: null },
  { month: 'Mar', desktop: 0, mobile: 120 },
];

const rows: Array<VisitsRow> = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
];

/** The values a series plots, in order. */
const plottedValues = (series: {
  data: Array<{ value: number | null }>;
}): Array<number | null> => series.data.map((point) => point.value);

/** Builds a chart of `rows` by month, plotting desktop unless overridden. */
const buildVisitsChart = (
  overrides: Partial<AreaChartOptionInput<VisitsRow>> = {},
): ReturnType<typeof buildAreaChartOption<VisitsRow>> =>
  buildAreaChartOption({
    data: rows,
    index: 'month',
    categories: ['desktop'],
    theme,
    ...overrides,
  });

describe('buildAreaChartOption', () => {
  it('plots one filled line per category, reaching both edges of the axis', () => {
    const option = buildVisitsChart({
      categories: ['desktop', { key: 'mobile', label: 'Mobile' }],
    });

    expect(option.xAxis).toMatchObject({
      type: 'category',
      data: ['Jan', 'Feb', 'Mar'],
      boundaryGap: false,
    });

    expect(option.yAxis).toMatchObject({ type: 'value' });

    expect(option.series).toMatchObject([
      {
        type: 'line',
        name: 'desktop',
        lineStyle: { color: 'rgb(1, 1, 1)', width: 2 },
      },
      {
        type: 'line',
        name: 'Mobile',
        lineStyle: { color: 'rgb(2, 2, 2)', width: 2 },
      },
    ]);

    expect(option.series.map(plottedValues)).toEqual([
      [186, 305, 237],
      [80, 200, 120],
    ]);
  });

  it('hides point markers until hover, except on a point with no neighbour to draw a line to', () => {
    const option = buildVisitsChart({
      data: [
        { month: 'Jan', desktop: 186 },
        { month: 'Feb', desktop: 305 },
        { month: 'Mar', desktop: null },
        { month: 'Apr', desktop: 73 },
        { month: 'May', desktop: null },
      ],
    });

    const [series] = option.series;

    expect(series.data.map((point) => point.itemStyle.opacity)).toEqual([
      0, 0, 0, 1, 0,
    ]);

    expect(series.emphasis).toMatchObject({ itemStyle: { opacity: 1 } });

    expect(
      buildVisitsChart({ data: [rows[0]], stacked: true }).series[0].data[0]
        .itemStyle.opacity,
    ).toBe(1);
  });

  it('rings each point marker with the background, so it stands off the line', () => {
    const option = buildVisitsChart();

    expect(option.series[0]).toMatchObject({
      symbol: 'circle',
      symbolSize: 8,
      // Grows to 10px on hover.
      emphasis: { scale: 10 / 8 },
      itemStyle: {
        color: 'rgb(1, 1, 1)',
        borderColor: 'rgb(250, 250, 250)',
        borderWidth: 2,
      },
    });

    // The legend icons take the series colour without the ring.
    expect(option.legend).toMatchObject({ itemStyle: { borderWidth: 0 } });
  });

  it('fades each area from the series colour at the line to near clear at the base', () => {
    const { areaStyle } = buildVisitsChart().series[0];

    expect(areaStyle.color).toEqual({
      type: 'linear',
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: 'rgba(1, 1, 1, 0.4)' },
        { offset: 1, color: 'rgba(1, 1, 1, 0.05)' },
      ],
    });
  });

  it('fades colours that already carry an alpha, as the theme resolves them', () => {
    const { areaStyle } = buildVisitsChart({
      categories: [{ key: 'desktop', color: 'rgba(10, 20, 30, 1)' }],
    }).series[0];

    expect(areaStyle.color.colorStops).toEqual([
      { offset: 0, color: 'rgba(10, 20, 30, 0.4)' },
      { offset: 1, color: 'rgba(10, 20, 30, 0.05)' },
    ]);
  });

  it('leaves a gap where a value is missing instead of dropping to zero', () => {
    const option = buildVisitsChart({
      data: gappyRows,
      categories: ['desktop', 'mobile'],
    });

    expect(option.series.map(plottedValues)).toEqual([
      [186, null, 0],
      [80, null, 120],
    ]);

    expect(option.series[0].connectNulls).toBe(false);
  });

  it('stacks a missing value as zero so the layers above stay on the stack, but still reports it as missing', () => {
    const option = buildVisitsChart({
      data: gappyRows,
      categories: ['desktop', 'mobile'],
      stacked: true,
    });

    expect(option.series.map(plottedValues)).toEqual([
      [186, 0, 0],
      [80, 0, 120],
    ]);

    const { valueFormatter } = option.series[0].tooltip;

    expect(valueFormatter(0, 1)).toBe('—');
    expect(valueFormatter(0, 2)).toBe('0');
    expect(valueFormatter(186, 0)).toBe('186');
  });

  it('shows a dash in the tooltip for a missing value', () => {
    const { valueFormatter } = buildVisitsChart({
      valueFormat: { style: 'currency', currency: 'USD' },
    }).tooltip;

    expect(valueFormatter(48_215.5)).toBe('$48,215.50');
    expect(valueFormatter(null)).toBe('—');
    expect(valueFormatter(undefined)).toBe('—');
    expect(valueFormatter('-')).toBe('—');
  });

  it('stacks every series into one stack only when asked', () => {
    const categories: AreaChartOptionInput<VisitsRow>['categories'] = [
      'desktop',
      'mobile',
    ];

    expect(
      buildVisitsChart({ categories }).series.map((series) => series.stack),
    ).toEqual([undefined, undefined]);

    expect(
      buildVisitsChart({ categories, stacked: true }).series.map(
        (series) => series.stack,
      ),
    ).toEqual(['total', 'total']);
  });

  it('draws smooth curves that do not overshoot by default, or straight or stepped lines', () => {
    expect(buildVisitsChart().series[0]).toMatchObject({
      smooth: true,
      smoothMonotone: 'x',
      step: false,
    });

    expect(buildVisitsChart({ curve: 'linear' }).series[0]).toMatchObject({
      smooth: false,
      step: false,
    });

    expect(buildVisitsChart({ curve: 'step' }).series[0]).toMatchObject({
      smooth: false,
      step: 'middle',
    });
  });

  it('points at the hovered column with a dashed line', () => {
    expect(buildVisitsChart().tooltip.axisPointer).toMatchObject({
      type: 'line',
      lineStyle: { color: 'rgb(200, 200, 200)', type: 'dashed' },
    });
  });
});
