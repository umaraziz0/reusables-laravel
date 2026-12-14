import type { ChartRow } from './cartesian';
import type { LineChartPartsInput } from './lineSeries';
import type { LineSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';

import { buildLineChartParts } from './lineSeries';

export type AreaChartOption = ComposeOption<
  | LineSeriesOption
  | GridComponentOption
  | LegendComponentOption
  | TooltipComponentOption
>;

export type AreaChartOptionInput<Row extends ChartRow> =
  LineChartPartsInput<Row> & {
    stacked?: boolean;
  };

/** The fill's opacity just under the line, and at the base of the plot. */
const FILL_TOP_OPACITY = 0.4;

const FILL_BOTTOM_OPACITY = 0.05;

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

/**
 * Builds the ECharts option for an area chart from rows of data. The return
 * type is left inferred, narrower than `AreaChartOption`, so callers can read
 * the axes, tooltip and series it builds without casting.
 */
export const buildAreaChartOption = <Row extends ChartRow>(
  input: AreaChartOptionInput<Row>,
) => {
  const { categories, series, ...parts } = buildLineChartParts(input);
  const stacked = input.stacked ?? false;

  const option = {
    ...parts,
    series: categories.map((category) => ({
      ...series(category, { stacked }),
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
    })) satisfies Array<LineSeriesOption>,
  } satisfies AreaChartOption;

  return option;
};
