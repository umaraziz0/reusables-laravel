import type { CartesianChartInput } from './cartesian';
import type { ChartRow } from './chartBase';
import type { BarSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';

import { buildCartesianParts, STACK_NAME } from './cartesian';

export type BarChartOption = ComposeOption<
  | BarSeriesOption
  | GridComponentOption
  | LegendComponentOption
  | TooltipComponentOption
>;

export type BarChartOptionInput<Row extends ChartRow> =
  CartesianChartInput<Row> & {
    stacked?: boolean;
    horizontal?: boolean;
    showLabels?: boolean;
  };

const BAR_RADIUS = 4;

const BAR_MAX_WIDTH = 48;

/**
 * Builds the ECharts option for a bar chart from rows of data. The return type
 * is left inferred, narrower than `BarChartOption`, so callers can read the
 * axes, tooltip and series it builds without casting.
 */
export const buildBarChartOption = <Row extends ChartRow>(
  input: BarChartOptionInput<Row>,
) => {
  const { theme } = input;
  const parts = buildCartesianParts(input);
  const { categories, formatValue } = parts;
  const stacked = input.stacked ?? false;
  const horizontal = input.horizontal ?? false;

  // Round the bar's free end: the top, or the right end when horizontal.
  const roundedEnd = horizontal
    ? [0, BAR_RADIUS, BAR_RADIUS, 0]
    : [BAR_RADIUS, BAR_RADIUS, 0, 0];

  const lastPosition = categories.length - 1;

  // Labels sit past the bar's end, or inside each segment of a stack, where
  // an empty segment's "0" would overlap its neighbours.
  const label = {
    show: input.showLabels ?? false,
    position: stacked
      ? ('inside' as const)
      : horizontal
        ? ('right' as const)
        : ('top' as const),
    color: stacked ? undefined : theme.mutedForeground,
    formatter: ({ value }: { value?: unknown }): string =>
      stacked && Number(value) === 0 ? '' : formatValue(Number(value)),
  };

  const option = {
    animation: parts.animation,
    grid: parts.grid,
    xAxis: horizontal ? parts.valueAxis : parts.categoryAxis,
    yAxis: horizontal ? parts.categoryAxis : parts.valueAxis,
    legend: parts.legend,
    tooltip: {
      ...parts.tooltip,
      axisPointer: {
        type: 'shadow' as const,
        shadowStyle: { color: theme.border, opacity: 0.4 },
      },
      valueFormatter: (value: unknown) => formatValue(Number(value)),
    },
    series: categories.map((category, position) => ({
      type: 'bar' as const,
      name: category.label,
      stack: stacked ? STACK_NAME : undefined,
      barMaxWidth: BAR_MAX_WIDTH,
      label,
      data: input.data.map((row) => Number(row[category.key])),
      itemStyle: {
        color: category.color,
        borderRadius: !stacked || position === lastPosition ? roundedEnd : 0,
      },
    })) satisfies Array<BarSeriesOption>,
  } satisfies BarChartOption;

  return option;
};
