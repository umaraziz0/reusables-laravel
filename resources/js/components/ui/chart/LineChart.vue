<script setup lang="ts" generic="Row extends ChartRow">
import type { ChartCategory } from './cartesian';
import type { ChartRow } from './chartBase';
import type { ChartCurve } from './lineSeries';
import type { HTMLAttributes } from 'vue';

import { usePreferredReducedMotion } from '@vueuse/core';
import { computed } from 'vue';
import VChart from 'vue-echarts';

import { buildLineChartOption } from './buildLineChartOption';
import ChartFrame from './ChartFrame.vue';
import './echarts';
import { useChartTheme, useResolvedCategories } from './useChartTheme';

/**
 * Plots one line per entry in `categories` against the `index` column of each
 * row in `data`. `title` labels the chart for screen readers; it is not shown.
 * A `null` or missing value leaves a gap; the tooltip shows it as "—". Point
 * markers show on hover, or on every point with `dots`. `valueFormat` formats
 * the tooltip values, and the value axis shows the same style in compact
 * notation.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    data: Array<Row>;
    index: keyof Row & string;
    categories: Array<ChartCategory<Row>>;
    curve?: ChartCurve;
    dots?: boolean;
    showLegend?: boolean;
    showTooltip?: boolean;
    showGrid?: boolean;
    valueFormat?: Intl.NumberFormatOptions;
    loading?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    curve: 'smooth',
    dots: false,
    showLegend: true,
    showTooltip: true,
    showGrid: true,
    valueFormat: () => ({}),
    loading: false,
  },
);

const theme = useChartTheme();
const reducedMotion = usePreferredReducedMotion();
const resolvedCategories = useResolvedCategories(() => props.categories, theme);

const chartOption = computed(() =>
  buildLineChartOption({
    data: props.data,
    index: props.index,
    categories: resolvedCategories.value,
    theme: theme.value,
    curve: props.curve,
    dots: props.dots,
    showLegend: props.showLegend,
    showTooltip: props.showTooltip,
    showGrid: props.showGrid,
    valueFormat: props.valueFormat,
    reducedMotion: reducedMotion.value === 'reduce',
  }),
);
</script>

<template>
  <ChartFrame
    name="line-chart"
    :title="title"
    :loading="loading"
    :empty="data.length === 0"
    :class="props.class"
  >
    <VChart :option="chartOption" autoresize class="size-full" />
  </ChartFrame>
</template>
