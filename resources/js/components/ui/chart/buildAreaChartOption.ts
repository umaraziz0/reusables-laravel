import type { CartesianChartInput, ChartRow } from './cartesian';
import type { LineSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';

import { buildCartesianParts, STACK_NAME } from './cartesian';

export type AreaChartOption = ComposeOption<
  | LineSeriesOption
  | GridComponentOption
  | LegendComponentOption
  | TooltipComponentOption
>;

/** How the line between two points is drawn. */
export type AreaChartCurve = 'smooth' | 'linear' | 'step';

export type AreaChartOptionInput<Row extends ChartRow> =
  CartesianChartInput<Row> & {
    stacked?: boolean;
    curve?: AreaChartCurve;
  };

const LINE_WIDTH = 2;

/** The fill's opacity just under the line, and at the base of the plot. */
const FILL_TOP_OPACITY = 0.4;

const FILL_BOTTOM_OPACITY = 0.05;

const MISSING_VALUE = '—';

const RGB_CHANNELS = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/u;

/**
 * Sets the opacity of an `rgb()` or `rgba()` colour, the forms the chart
 * theme resolves to. Returns any other colour unchanged.
 */
const withOpacity = (color: string, opacity: number): string => {
  const channels = RGB_CHANNELS.exec(color);

  if (!channels) {
    return color;
  }

  const [, red, green, blue] = channels;

  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
};

const isMissing = (value: unknown): value is null | undefined =>
  value === null || value === undefined;

/**
 * Turns a series' values into points. A missing value is drawn as a gap, but
 * a stack needs every layer, or the layers above it drop onto the axis there:
 * it stacks as zero. Point markers are hidden, except on a point with no
 * neighbour, which has no line or area to show it.
 */
const toPoints = (values: Array<unknown>, stacked: boolean) => {
  const plotted = values.map((value) =>
    isMissing(value) ? (stacked ? 0 : null) : Number(value),
  );

  const isDrawn = (position: number): boolean =>
    plotted[position] !== null && plotted[position] !== undefined;

  return plotted.map((value, position) => ({
    value,
    itemStyle: {
      opacity:
        isDrawn(position) && !isDrawn(position - 1) && !isDrawn(position + 1)
          ? 1
          : 0,
    },
  }));
};

const toCurve = (curve: AreaChartCurve) => ({
  smooth: curve === 'smooth',
  // Monotone smoothing keeps the curve from overshooting past its points.
  smoothMonotone: curve === 'smooth' ? ('x' as const) : undefined,
  step: curve === 'step' ? ('middle' as const) : (false as const),
});

/**
 * Builds the ECharts option for an area chart from rows of data. The return
 * type is left inferred, narrower than `AreaChartOption`, so callers can read
 * the axes, tooltip and series it builds without casting.
 */
export const buildAreaChartOption = <Row extends ChartRow>(
  input: AreaChartOptionInput<Row>,
) => {
  const { theme } = input;
  const parts = buildCartesianParts(input);
  const { formatValue } = parts;
  const stacked = input.stacked ?? false;
  const curve = toCurve(input.curve ?? 'smooth');

  const formatTooltipValue = (value: unknown): string =>
    typeof value === 'number' && Number.isFinite(value)
      ? formatValue(value)
      : MISSING_VALUE;

  const option = {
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
    series: parts.categories.map((category) => {
      const values = input.data.map((row) => row[category.key]);

      return {
        type: 'line' as const,
        name: category.label,
        stack: stacked ? STACK_NAME : undefined,
        ...curve,
        connectNulls: false,
        showAllSymbol: true,
        symbol: 'circle',
        data: toPoints(values, stacked),
        // Hidden point markers show on the hovered column.
        emphasis: { itemStyle: { opacity: 1 } },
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
        areaStyle: {
          color: {
            type: 'linear' as const,
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: withOpacity(category.color, FILL_TOP_OPACITY),
              },
              {
                offset: 1,
                color: withOpacity(category.color, FILL_BOTTOM_OPACITY),
              },
            ],
          },
        },
      };
    }) satisfies Array<LineSeriesOption>,
  } satisfies AreaChartOption;

  return option;
};
