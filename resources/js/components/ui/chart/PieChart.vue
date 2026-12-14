<script setup lang="ts" generic="Row extends ChartRow">
import type { PieChartVariant } from './buildPieChartOption';
import type { ChartRow } from './chartBase';
import type { HTMLAttributes } from 'vue';

import { usePreferredReducedMotion } from '@vueuse/core';
import { computed } from 'vue';
import VChart from 'vue-echarts';

import { buildPieChartOption } from './buildPieChartOption';
import ChartFrame from './ChartFrame.vue';
import './echarts';
import { resolveChartColor, useChartTheme } from './useChartTheme';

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
  defineProps<{
    title: string;
    data: Array<Row>;
    index: keyof Row & string;
    category: keyof Row & string;
    variant?: PieChartVariant;
    colors?: Array<string>;
    showLegend?: boolean;
    showTooltip?: boolean;
    valueFormat?: Intl.NumberFormatOptions;
    loading?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    variant: 'donut',
    colors: () => [],
    showLegend: true,
    showTooltip: true,
    valueFormat: () => ({}),
    loading: false,
  },
);

const theme = useChartTheme();
const reducedMotion = usePreferredReducedMotion();

/** Reading `theme` resolves the colours again in dark mode. */
const resolvedColors = computed(() => {
  void theme.value;

  return props.colors.map((color) => resolveChartColor(color));
});

const chart = computed(() =>
  buildPieChartOption({
    data: props.data,
    index: props.index,
    category: props.category,
    theme: theme.value,
    variant: props.variant,
    colors: resolvedColors.value,
    showLegend: props.showLegend,
    showTooltip: props.showTooltip,
    valueFormat: props.valueFormat,
    reducedMotion: reducedMotion.value === 'reduce',
  }),
);
</script>

<template>
  <ChartFrame
    name="pie-chart"
    :title="title"
    :loading="loading"
    :empty="chart.isEmpty"
    :class="props.class"
  >
    <VChart :option="chart.option" autoresize class="size-full" />
  </ChartFrame>
</template>
