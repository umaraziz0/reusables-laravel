import type { ChartBaseInput, ChartRow } from './chartBase';
import type { ChartTheme } from './useChartTheme';

import { buildChartBase, LOCALE } from './chartBase';

/** A series key, or the key with its legend label and colour. */
export type ChartCategory<Row extends ChartRow> =
  | (keyof Row & string)
  | { key: keyof Row & string; label?: string; color?: string };

/** What every chart with a category axis and a value axis takes. */
export type CartesianChartInput<Row extends ChartRow> = ChartBaseInput & {
  data: Array<Row>;
  index: keyof Row & string;
  categories: Array<ChartCategory<Row>>;
  showGrid?: boolean;
};

export type ResolvedCategory = { key: string; label: string; color: string };

/** The one stack every series joins when a chart is stacked. */
export const STACK_NAME = 'total';

const resolveCategories = <Row extends ChartRow>(
  categories: Array<ChartCategory<Row>>,
  theme: ChartTheme,
): Array<ResolvedCategory> =>
  categories.map((category, position) => {
    const { key, label, color } =
      typeof category === 'string' ? { key: category } : category;

    return {
      key,
      label: label ?? key,
      color: color ?? theme.colors[position % theme.colors.length],
    };
  });

/**
 * Builds the parts of an ECharts option that bar, line and area charts share:
 * the chart base, the resolved categories, both axes, the grid and an axis
 * tooltip. Each chart adds its own series and tooltip pointer.
 */
export const buildCartesianParts = <Row extends ChartRow>(
  input: CartesianChartInput<Row>,
) => {
  const { theme } = input;
  const base = buildChartBase(input);

  const compactFormat = new Intl.NumberFormat(LOCALE, {
    ...input.valueFormat,
    notation: 'compact',
    minimumFractionDigits: undefined,
    maximumFractionDigits: 1,
  });

  const axisLabel = { color: theme.mutedForeground };

  return {
    categories: resolveCategories(input.categories, theme),
    formatValue: base.formatValue,
    animation: base.animation,
    categoryAxis: {
      type: 'category' as const,
      data: input.data.map((row) => String(row[input.index])),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel,
    },
    valueAxis: {
      type: 'value' as const,
      axisLabel: {
        ...axisLabel,
        formatter: (value: number) => compactFormat.format(value),
      },
      splitLine: {
        show: input.showGrid ?? true,
        lineStyle: { color: theme.border, type: 'dashed' as const },
      },
    },
    // The bottom margin leaves room for the legend below the plot.
    grid: {
      left: 0,
      right: 0,
      top: 8,
      bottom: base.showLegend ? 32 : 0,
      containLabel: true,
    },
    legend: base.legend,
    tooltip: { ...base.tooltip, trigger: 'axis' as const },
  };
};
