import type { CartesianChartInput, ResolvedCategory } from './cartesian';
import type { ChartRow } from './chartBase';
import type { LineSeriesOption } from 'echarts/charts';

import { buildCartesianParts, STACK_NAME } from './cartesian';

/** How the line between two points is drawn. */
export type ChartCurve = 'smooth' | 'linear' | 'step';

export type LineChartPartsInput<Row extends ChartRow> =
  CartesianChartInput<Row> & {
    curve?: ChartCurve;
  };

/** How one series is drawn, beyond what the chart sets for every series. */
type LineSeriesSettings = {
  stacked?: boolean;
  dots?: boolean;
};

const LINE_WIDTH = 2;

/** A point marker's size at rest, and on hover. */
const MARKER_SIZE = 8;

const HOVER_MARKER_SIZE = 10;

const MISSING_VALUE = '—';

const isMissing = (value: unknown): value is null | undefined =>
  value === null || value === undefined;

/**
 * Turns a series' values into points. A missing value is drawn as a gap, but
 * a stack needs every layer, or the layers above it drop onto the axis there:
 * it stacks as zero. Point markers are hidden until hover, except on a point
 * with no neighbour, which has no line or area to show it, and on every point
 * with a value when `dots` is set.
 */
const toPoints = (values: Array<unknown>, stacked: boolean, dots: boolean) => {
  const plotted = values.map((value) =>
    isMissing(value) ? (stacked ? 0 : null) : Number(value),
  );

  const isDrawn = (position: number): boolean =>
    plotted[position] !== null && plotted[position] !== undefined;

  return plotted.map((value, position) => ({
    value,
    itemStyle: {
      opacity:
        isDrawn(position) &&
        (dots || (!isDrawn(position - 1) && !isDrawn(position + 1)))
          ? 1
          : 0,
    },
  }));
};

const toCurve = (curve: ChartCurve) => ({
  smooth: curve === 'smooth',
  // Monotone smoothing keeps the curve from overshooting past its points.
  smoothMonotone: curve === 'smooth' ? ('x' as const) : undefined,
  step: curve === 'step' ? ('middle' as const) : (false as const),
});

/**
 * Builds the parts of an ECharts option that line and area charts share: the
 * cartesian parts, an edge-to-edge category axis, a tooltip with a dashed
 * pointer that shows a missing value as "—", and `series()`, which draws one
 * category's line. Each chart adds its own fill or markers to the series.
 */
export const buildLineChartParts = <Row extends ChartRow>(
  input: LineChartPartsInput<Row>,
) => {
  const { theme } = input;
  const parts = buildCartesianParts(input);
  const curve = toCurve(input.curve ?? 'smooth');

  const formatTooltipValue = (value: unknown): string =>
    typeof value === 'number' && Number.isFinite(value)
      ? parts.formatValue(value)
      : MISSING_VALUE;

  const series = (
    category: ResolvedCategory,
    settings: LineSeriesSettings = {},
  ) => {
    const stacked = settings.stacked ?? false;
    const values = input.data.map((row) => row[category.key]);

    return {
      type: 'line' as const,
      name: category.label,
      stack: stacked ? STACK_NAME : undefined,
      ...curve,
      connectNulls: false,
      showAllSymbol: true,
      symbol: 'circle',
      symbolSize: MARKER_SIZE,
      data: toPoints(values, stacked, settings.dots ?? false),
      // Hidden point markers show, and grow, on the hovered column.
      emphasis: {
        scale: HOVER_MARKER_SIZE / MARKER_SIZE,
        itemStyle: { opacity: 1 },
      },
      tooltip: {
        valueFormatter: (value: unknown, dataIndex: number): string =>
          isMissing(values[dataIndex])
            ? MISSING_VALUE
            : formatTooltipValue(value),
      },
      // A ring in the background colour sets the marker off the line.
      itemStyle: {
        color: category.color,
        borderColor: theme.background,
        borderWidth: LINE_WIDTH,
      },
      lineStyle: { color: category.color, width: LINE_WIDTH },
    } satisfies LineSeriesOption;
  };

  return {
    categories: parts.categories,
    animation: parts.animation,
    grid: parts.grid,
    xAxis: { ...parts.categoryAxis, boundaryGap: false },
    yAxis: parts.valueAxis,
    legend: parts.legend,
    tooltip: {
      ...parts.tooltip,
      axisPointer: {
        type: 'line' as const,
        lineStyle: { color: theme.border, type: 'dashed' as const },
      },
      valueFormatter: formatTooltipValue,
    },
    series,
  };
};
