<script setup lang="ts" generic="Row extends ChartRow">
import type { ChartCategory, ChartRow } from './buildBarChartOption';
import type { HTMLAttributes } from 'vue';

import { usePreferredReducedMotion } from '@vueuse/core';
import { cn } from 'cn';
import { computed } from 'vue';
import VChart from 'vue-echarts';

import { Skeleton } from '@/components/ui/skeleton';

import { buildBarChartOption } from './buildBarChartOption';
import './echarts';
import { resolveChartColor, useChartTheme } from './useChartTheme';

/**
 * Plots one bar series per entry in `categories` against the `index` column of
 * each row in `data`. `title` labels the chart for screen readers; it is not
 * shown. `valueFormat` formats the tooltip values and the `showLabels` bar
 * labels, and the value axis shows the same style in compact notation. While
 * `loading`, or with no rows, the label gains "(loading)" or "(no data)",
 * because a screen reader reads only the label of an image.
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

const accessibleLabel = computed(() => {
  if (props.loading) {
    return `${props.title} (loading)`;
  }

  return props.data.length === 0 ? `${props.title} (no data)` : props.title;
});

const theme = useChartTheme();
const reducedMotion = usePreferredReducedMotion();

/**
 * Resolves each category's own colour, which may be a `var(--token)` or an
 * `oklch()` value. Reading `theme` makes it resolve again in dark mode.
 */
const resolvedCategories = computed(() => {
  void theme.value;

  return props.categories.map((category) =>
    typeof category === 'object' && category.color
      ? { ...category, color: resolveChartColor(category.color) }
      : category,
  );
});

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
  <div
    data-slot="bar-chart"
    role="img"
    :aria-label="accessibleLabel"
    :aria-busy="loading || undefined"
    :class="cn('relative h-80 w-full', props.class)"
  >
    <Skeleton v-if="loading" class="size-full" />
    <div
      v-else-if="data.length === 0"
      data-slot="bar-chart-empty"
      class="flex size-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground"
    >
      No data
    </div>
    <VChart v-else :option="chartOption" autoresize class="size-full" />
  </div>
</template>
