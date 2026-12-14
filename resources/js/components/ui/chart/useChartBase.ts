import type { ChartBaseInput } from './chartBase';
import type { ChartTheme } from './useChartTheme';
import type { ComputedRef, HTMLAttributes, Ref } from 'vue';

import { usePreferredReducedMotion } from '@vueuse/core';
import { computed } from 'vue';

import { useChartTheme } from './useChartTheme';

/**
 * The props every chart component takes. `title` labels the chart for screen
 * readers; it is not shown. `valueFormat` formats the values the chart shows.
 */
export type ChartBaseProps = {
  title: string;
  showLegend?: boolean;
  showTooltip?: boolean;
  valueFormat?: Intl.NumberFormatOptions;
  loading?: boolean;
  class?: HTMLAttributes['class'];
};

/** Defaults for `ChartBaseProps`, to spread into each chart's `withDefaults`. */
export const CHART_BASE_DEFAULTS = {
  showLegend: true,
  showTooltip: true,
  valueFormat: (): Intl.NumberFormatOptions => ({}),
  loading: false,
};

/** The theme a chart component reads, and the input its builder takes. */
export type ChartBase = {
  theme: Readonly<Ref<ChartTheme>>;
  baseInput: ComputedRef<ChartBaseInput>;
};

/**
 * Reads the chart theme and the reduced-motion setting, and combines them
 * with the shared props into the input every chart builder takes.
 */
export const useChartBase = (props: ChartBaseProps): ChartBase => {
  const theme = useChartTheme();
  const reducedMotion = usePreferredReducedMotion();

  return {
    theme,
    baseInput: computed(() => ({
      theme: theme.value,
      showLegend: props.showLegend,
      showTooltip: props.showTooltip,
      valueFormat: props.valueFormat,
      reducedMotion: reducedMotion.value === 'reduce',
    })),
  };
};
