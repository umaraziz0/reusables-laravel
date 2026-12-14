import type { LineChartOptionInput } from './buildLineChartOption';
import type { ChartTheme } from './useChartTheme';

import { describe, expect, it } from 'vite-plus/test';

import { buildLineChartOption } from './buildLineChartOption';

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

const rows: Array<VisitsRow> = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
];

/** Builds a chart of `rows` by month, plotting desktop unless overridden. */
const buildVisitsChart = (
  overrides: Partial<LineChartOptionInput<VisitsRow>> = {},
): ReturnType<typeof buildLineChartOption<VisitsRow>> =>
  buildLineChartOption({
    data: rows,
    index: 'month',
    categories: ['desktop'],
    theme,
    ...overrides,
  });

describe('buildLineChartOption', () => {
  it('plots one unfilled line per category, reaching both edges of the axis', () => {
    const option = buildVisitsChart({
      categories: ['desktop', { key: 'mobile', label: 'Mobile' }],
    });

    expect(option.xAxis).toMatchObject({
      type: 'category',
      data: ['Jan', 'Feb', 'Mar'],
      boundaryGap: false,
    });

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

    expect(option.series.every((series) => !('areaStyle' in series))).toBe(
      true,
    );
  });

  it('shows a marker on every point with a value when asked for dots, and only on hover otherwise', () => {
    const data = [
      { month: 'Jan', desktop: 186 },
      { month: 'Feb', desktop: null },
      { month: 'Mar', desktop: 237 },
      { month: 'Apr', desktop: 73 },
    ];

    const markerOpacities = (dots: boolean): Array<number> =>
      buildVisitsChart({ data, dots }).series[0].data.map(
        (point) => point.itemStyle.opacity,
      );

    // Without dots, only January shows: it has no neighbour to draw a line to.
    expect(markerOpacities(false)).toEqual([1, 0, 0, 0]);
    expect(markerOpacities(true)).toEqual([1, 0, 1, 1]);
  });

  it('leaves a gap where a value is missing instead of dropping to zero', () => {
    const option = buildVisitsChart({
      data: [
        { month: 'Jan', desktop: 186 },
        { month: 'Feb', desktop: null },
        { month: 'Mar', desktop: 0 },
      ],
    });

    expect(option.series[0].data.map((point) => point.value)).toEqual([
      186,
      null,
      0,
    ]);
  });

  it('shows a dash in the tooltip for a missing value', () => {
    const option = buildVisitsChart({
      data: [
        { month: 'Jan', desktop: 186 },
        { month: 'Feb', desktop: null },
      ],
      valueFormat: { style: 'currency', currency: 'USD' },
    });

    const { valueFormatter } = option.series[0].tooltip;

    expect(valueFormatter(186, 0)).toBe('$186.00');
    expect(valueFormatter(null, 1)).toBe('—');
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
});
