import type { ChartTheme } from './useChartTheme';
import type { BarSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';

import { format, util } from 'echarts/core';

export type BarChartOption = ComposeOption<
  | BarSeriesOption
  | GridComponentOption
  | LegendComponentOption
  | TooltipComponentOption
>;

export type ChartRow = Record<string, unknown>;

/** A series key, or the key with its legend label and colour. */
export type ChartCategory<Row extends ChartRow> =
  | (keyof Row & string)
  | { key: keyof Row & string; label?: string; color?: string };

export type BarChartOptionInput<Row extends ChartRow> = {
  data: Array<Row>;
  index: keyof Row & string;
  categories: Array<ChartCategory<Row>>;
  theme: ChartTheme;
  stacked?: boolean;
  horizontal?: boolean;
  valueFormat?: Intl.NumberFormatOptions;
  showLegend?: boolean;
  showTooltip?: boolean;
  showGrid?: boolean;
  showLabels?: boolean;
  reducedMotion?: boolean;
  /** Merged over the built option last, for anything the inputs don't cover. */
  option?: BarChartOption;
};

const BAR_RADIUS = 4;

const BAR_MAX_WIDTH = 48;

const STACK_NAME = 'total';

const LOCALE = 'en-US';

/** The fields of an ECharts axis tooltip entry that the tooltip reads. */
type TooltipEntry = {
  name?: unknown;
  seriesName?: unknown;
  value?: unknown;
  color?: unknown;
};

const escapeHtml = (value: unknown): string => format.encodeHTML(String(value));

/**
 * Builds the tooltip markup: the index value, then one row per series with a
 * colour dot, its label and its formatted value. Every label is escaped,
 * because ECharts inserts the result as HTML.
 */
const renderTooltip = (
  entries: Array<TooltipEntry>,
  formatValue: (value: number) => string,
): string => {
  const heading = escapeHtml(entries[0]?.name ?? '');

  const lines = entries.map(
    (entry) =>
      `<div class="flex items-center gap-2">` +
      `<span class="size-2.5 shrink-0 rounded-[2px]" style="background:${escapeHtml(entry.color)}"></span>` +
      `<span class="text-muted-foreground">${escapeHtml(entry.seriesName)}</span>` +
      `<span class="ml-auto pl-4 font-medium tabular-nums">${escapeHtml(formatValue(Number(entry.value)))}</span>` +
      `</div>`,
  );

  return `<div class="grid gap-1.5 text-xs"><div class="font-medium">${heading}</div>${lines.join('')}</div>`;
};

type ResolvedCategory = { key: string; label: string; color: string };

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
 * Builds the ECharts option for a bar chart from rows of data. The return type
 * is left inferred, narrower than `BarChartOption`, so callers can read the
 * axes, tooltip and series it builds without casting.
 */
export const buildBarChartOption = <Row extends ChartRow>(
  input: BarChartOptionInput<Row>,
) => {
  const { theme } = input;
  const categories = resolveCategories(input.categories, theme);
  const stacked = input.stacked ?? false;
  const horizontal = input.horizontal ?? false;

  const fullFormat = new Intl.NumberFormat(LOCALE, input.valueFormat);

  const compactFormat = new Intl.NumberFormat(LOCALE, {
    ...input.valueFormat,
    notation: 'compact',
    minimumFractionDigits: undefined,
    maximumFractionDigits: 1,
  });

  const axisLabel = { color: theme.mutedForeground };

  const categoryAxis = {
    type: 'category' as const,
    data: input.data.map((row) => String(row[input.index])),
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel,
  };

  const valueAxis = {
    type: 'value' as const,
    axisLabel: {
      ...axisLabel,
      formatter: (value: number) => compactFormat.format(value),
    },
    splitLine: {
      show: input.showGrid ?? true,
      lineStyle: { color: theme.border, type: 'dashed' as const },
    },
  };

  // Round the bar's free end: the top, or the right end when horizontal.
  const roundedEnd = horizontal
    ? [0, BAR_RADIUS, BAR_RADIUS, 0]
    : [BAR_RADIUS, BAR_RADIUS, 0, 0];

  const lastPosition = categories.length - 1;
  const showLegend = input.showLegend ?? true;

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
      stacked && Number(value) === 0 ? '' : fullFormat.format(Number(value)),
  };

  const option = {
    animation: !(input.reducedMotion ?? false),
    // The bottom margin leaves room for the legend below the plot.
    grid: {
      left: 0,
      right: 0,
      top: 8,
      bottom: showLegend ? 32 : 0,
      containLabel: true,
    },
    xAxis: horizontal ? valueAxis : categoryAxis,
    yAxis: horizontal ? categoryAxis : valueAxis,
    legend: {
      show: showLegend,
      bottom: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: theme.mutedForeground },
    },
    tooltip: {
      show: input.showTooltip ?? true,
      trigger: 'axis' as const,
      axisPointer: {
        type: 'shadow' as const,
        shadowStyle: { color: theme.border, opacity: 0.4 },
      },
      backgroundColor: theme.popover,
      borderColor: theme.border,
      textStyle: { color: theme.popoverForeground },
      formatter: (params: TooltipEntry | Array<TooltipEntry>) =>
        renderTooltip(Array.isArray(params) ? params : [params], (value) =>
          fullFormat.format(value),
        ),
    },
    series: categories.map((category, position) => ({
      type: 'bar' as const,
      name: category.label,
      stack: stacked ? STACK_NAME : undefined,
      barMaxWidth: BAR_MAX_WIDTH,
      // Each series gets its own copy: the override merge below writes into
      // nested objects, so a shared one would leak between series.
      label: { ...label },
      data: input.data.map((row) => Number(row[category.key])),
      itemStyle: {
        color: category.color,
        borderRadius: !stacked || position === lastPosition ? roundedEnd : 0,
      },
    })) satisfies Array<BarSeriesOption>,
  } satisfies BarChartOption;

  if (!input.option) {
    return option;
  }

  // Merge series by position, so an override's `series: [{}, { label: … }]`
  // changes only the second series instead of replacing them all. ECharts'
  // own merge replaces arrays whole; it handles every other key. Both merges
  // write into the freshly built option, which nothing else holds.
  const { series: overrideSeries, ...overrideRest } = input.option;
  const merged = util.merge(option, overrideRest, true);

  if (overrideSeries !== undefined) {
    // ECharts reads a lone series object as a one-item array.
    const overrides = Array.isArray(overrideSeries)
      ? overrideSeries
      : [overrideSeries];

    merged.series = option.series.map((series, position) =>
      util.merge(series, overrides[position] ?? {}, true),
    );
  }

  return merged;
};
