import type { ChartRow } from './chartBase';
import type { LineChartPartsInput } from './lineSeries';
import type { LineSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';

import { buildLineChartParts } from './lineSeries';

export type LineChartOption = ComposeOption<
  | LineSeriesOption
  | GridComponentOption
  | LegendComponentOption
  | TooltipComponentOption
>;

export type LineChartOptionInput<Row extends ChartRow> =
  LineChartPartsInput<Row> & {
    dots?: boolean;
  };

/**
 * Builds the ECharts option for a line chart from rows of data. The return
 * type is left inferred, narrower than `LineChartOption`, so callers can read
 * the axes, tooltip and series it builds without casting.
 */
export const buildLineChartOption = <Row extends ChartRow>(
  input: LineChartOptionInput<Row>,
) => {
  const { categories, series, ...parts } = buildLineChartParts(input);
  const dots = input.dots ?? false;

  const option = {
    ...parts,
    series: categories.map((category) =>
      series(category, { dots }),
    ) satisfies Array<LineSeriesOption>,
  } satisfies LineChartOption;

  return option;
};
