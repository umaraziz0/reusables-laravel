<script setup lang="ts" generic="Row extends ChartRow">
import type { PieChartVariant } from './buildPieChartOption';
import type { ChartRow } from './chartBase';
import type { ChartBaseProps } from './useChartBase';

import { computed } from 'vue';

import { buildPieChartOption } from './buildPieChartOption';
import ChartFrame from './ChartFrame.vue';
import { CHART_BASE_DEFAULTS, useChartBase } from './useChartBase';
import { useResolvedColors } from './useChartTheme';

/**
 * Plots one slice per row in `data`, named by its `index` column and sized by
 * its `category` column. `title` labels the chart for screen readers; it is
 * not shown. A row whose value is missing, zero or negative is left out; with
 * none left, the chart shows "No data". Slices take the theme's chart colours
 * in row order, repeating after five; `colors` overrides them in row order and
 * accepts any CSS colour or `var(--token)`. The tooltip shows each value,
 * formatted with `valueFormat`, and its share of the whole.
 */
const props = withDefaults(
  defineProps<
    ChartBaseProps & {
      data: Array<Row>;
      index: keyof Row & string;
      category: keyof Row & string;
      variant?: PieChartVariant;
      colors?: Array<string>;
    }
  >(),
  {
    ...CHART_BASE_DEFAULTS,
    variant: 'donut',
    colors: () => [],
  },
);

const { theme, baseInput } = useChartBase(props);
const resolvedColors = useResolvedColors(() => props.colors, theme);

const chart = computed(() =>
  buildPieChartOption({
    ...baseInput.value,
    data: props.data,
    index: props.index,
    category: props.category,
    variant: props.variant,
    colors: resolvedColors.value,
  }),
);
</script>

<template>
  <ChartFrame
    name="pie-chart"
    :title="title"
    :loading="loading"
    :empty="chart.isEmpty"
    :option="chart.option"
    :class="props.class"
  />
</template>
