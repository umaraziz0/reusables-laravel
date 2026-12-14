<script setup lang="ts" generic="Row extends ChartRow">
import type { ChartCategory } from './cartesian';
import type { ChartRow } from './chartBase';
import type { HTMLAttributes } from 'vue';

import { usePreferredReducedMotion } from '@vueuse/core';
import { computed } from 'vue';
import VChart from 'vue-echarts';

import { buildBarChartOption } from './buildBarChartOption';
import ChartFrame from './ChartFrame.vue';
import './echarts';
import { useChartTheme, useResolvedCategories } from './useChartTheme';

/**
 * Plots one bar series per entry in `categories` against the `index` column of
 * each row in `data`. `title` labels the chart for screen readers; it is not
 * shown. `valueFormat` formats the tooltip values and the `showLabels` bar
 * labels, and the value axis shows the same style in compact notation.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    data: Array<Row>;
    index: keyof Row & string;
    categories: Array<ChartCategory<Row>>;
    stacked?: boolean;
    horizontal?: boolean;
    showLegend?: boolean;
    showTooltip?: boolean;
    showGrid?: boolean;
    showLabels?: boolean;
    valueFormat?: Intl.NumberFormatOptions;
    loading?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    stacked: false,
    horizontal: false,
    showLegend: true,
    showTooltip: true,
    showGrid: true,
    showLabels: false,
    valueFormat: () => ({}),
    loading: false,
  },
);

const theme = useChartTheme();
const reducedMotion = usePreferredReducedMotion();
const resolvedCategories = useResolvedCategories(() => props.categories, theme);

const chartOption = computed(() =>
  buildBarChartOption({
    data: props.data,
    index: props.index,
    categories: resolvedCategories.value,
    theme: theme.value,
    stacked: props.stacked,
    horizontal: props.horizontal,
    showLegend: props.showLegend,
    showTooltip: props.showTooltip,
    showGrid: props.showGrid,
    showLabels: props.showLabels,
    valueFormat: props.valueFormat,
    reducedMotion: reducedMotion.value === 'reduce',
  }),
);
</script>

<template>
  <ChartFrame
    name="bar-chart"
    :title="title"
    :loading="loading"
    :empty="data.length === 0"
    :class="props.class"
  >
    <VChart :option="chartOption" autoresize class="size-full" />
  </ChartFrame>
</template>
