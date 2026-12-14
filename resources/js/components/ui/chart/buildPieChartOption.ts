import type { ChartBaseInput, ChartRow } from './chartBase';
import type { PieSeriesOption } from 'echarts/charts';
import type {
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';

import { buildChartBase, LOCALE } from './chartBase';

export type PieChartOption = ComposeOption<
  PieSeriesOption | LegendComponentOption | TooltipComponentOption
>;

/** A donut has a hole in the middle; a pie does not. */
export type PieChartVariant = 'donut' | 'pie';

export type PieChartOptionInput<Row extends ChartRow> = ChartBaseInput & {
  data: Array<Row>;
  index: keyof Row & string;
  category: keyof Row & string;
  variant?: PieChartVariant;
  /** Slice colours in row order, resolved to a form ECharts can parse. */
  colors?: Array<string>;
};

/** The ring's inner and outer radius, as a share of the space for the pie. */
const DONUT_RADIUS = ['60%', '85%'];

const PIE_RADIUS = [0, '85%'];

/** The gap between slices, drawn in the background colour. */
const SLICE_GAP = 2;

const SLICE_CORNER_RADIUS = 4;

/** How far a hovered slice grows, in pixels. */
const HOVER_GROWTH = 4;

const shareFormat = new Intl.NumberFormat(LOCALE, {
  style: 'percent',
  maximumFractionDigits: 1,
});

/**
 * Builds the ECharts option for a pie or donut chart from rows of data, one
 * slice per row. A row whose value is missing, zero or negative has no share
 * of the whole, so it is left out, legend included, and `isEmpty` says when
 * no slice is left. The option's type is left inferred, narrower than
 * `PieChartOption`, so callers can read the series it builds without casting.
 */
export const buildPieChartOption = <Row extends ChartRow>(
  input: PieChartOptionInput<Row>,
) => {
  const { theme } = input;
  const base = buildChartBase(input);

  // Colours follow the row, so a row keeps its colour when another drops out.
  const slices = input.data
    .map((row, position) => ({
      name: String(row[input.index]),
      value: Number(row[input.category] ?? Number.NaN),
      itemStyle: {
        color:
          input.colors?.[position] ??
          theme.colors[position % theme.colors.length],
      },
    }))
    .filter((slice) => Number.isFinite(slice.value) && slice.value > 0);

  const total = slices.reduce((sum, slice) => sum + slice.value, 0);

  const option = {
    animation: base.animation,
    // Hiding a slice would make the drawn shares disagree with the tooltip's.
    legend: { ...base.legend, selectedMode: false },
    tooltip: { ...base.tooltip, trigger: 'item' as const },
    series: [
      {
        type: 'pie' as const,
        radius: input.variant === 'pie' ? PIE_RADIUS : DONUT_RADIUS,
        bottom: base.legendSpace,
        itemStyle: {
          borderColor: theme.background,
          borderWidth: SLICE_GAP,
          borderRadius: SLICE_CORNER_RADIUS,
        },
        label: { show: false },
        labelLine: { show: false },
        emphasis: { scaleSize: HOVER_GROWTH },
        tooltip: {
          valueFormatter: (_value: unknown, dataIndex: number): string => {
            const slice = slices[dataIndex];

            return `${base.formatValue(slice.value)} (${shareFormat.format(slice.value / total)})`;
          },
        },
        data: slices,
      },
    ] satisfies Array<PieSeriesOption>,
  } satisfies PieChartOption;

  return { option, isEmpty: slices.length === 0 };
};
