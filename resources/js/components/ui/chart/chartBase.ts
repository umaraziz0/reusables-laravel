import type { ChartTheme } from './useChartTheme';

export type ChartRow = Record<string, unknown>;

/** What every chart takes, whatever its shape. */
export type ChartBaseInput = {
  theme: ChartTheme;
  valueFormat?: Intl.NumberFormatOptions;
  showLegend?: boolean;
  showTooltip?: boolean;
  reducedMotion?: boolean;
};

export const LOCALE = 'en-US';

/**
 * Builds the parts of an ECharts option that every chart shares: the value
 * formatter, the animation switch, the legend below the chart and the
 * tooltip's colours. Each chart adds its own layout, series and tooltip
 * trigger.
 */
export const buildChartBase = (input: ChartBaseInput) => {
  const { theme } = input;
  const fullFormat = new Intl.NumberFormat(LOCALE, input.valueFormat);
  const showLegend = input.showLegend ?? true;

  return {
    formatValue: (value: number): string => fullFormat.format(value),
    animation: !(input.reducedMotion ?? false),
    showLegend,
    legend: {
      show: showLegend,
      bottom: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      // Point markers and slices carry a ring; legend icons do not.
      itemStyle: { borderWidth: 0 },
      textStyle: { color: theme.mutedForeground },
    },
    tooltip: {
      show: input.showTooltip ?? true,
      backgroundColor: theme.popover,
      borderColor: theme.border,
      textStyle: { color: theme.popoverForeground },
    },
  };
};
