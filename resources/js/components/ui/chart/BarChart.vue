<script setup lang="ts" generic="Row extends ChartRow">
import type { ChartCategory } from './cartesian';
import type { ChartRow } from './chartBase';
import type { ChartBaseProps } from './useChartBase';

import { computed } from 'vue';

import { buildBarChartOption } from './buildBarChartOption';
import ChartFrame from './ChartFrame.vue';
import { CHART_BASE_DEFAULTS, useChartBase } from './useChartBase';
import { useResolvedCategories } from './useChartTheme';

/**
 * Plots one bar series per entry in `categories` against the `index` column of
 * each row in `data`. `title` labels the chart for screen readers; it is not
 * shown. `valueFormat` formats the tooltip values and the `showLabels` bar
 * labels, and the value axis shows the same style in compact notation.
 */
const props = withDefaults(
  defineProps<
    ChartBaseProps & {
      data: Array<Row>;
      index: keyof Row & string;
      categories: Array<ChartCategory<Row>>;
      stacked?: boolean;
      horizontal?: boolean;
      showGrid?: boolean;
      showLabels?: boolean;
    }
  >(),
  {
    ...CHART_BASE_DEFAULTS,
    stacked: false,
    horizontal: false,
    showGrid: true,
    showLabels: false,
  },
);

const { theme, baseInput } = useChartBase(props);
const resolvedCategories = useResolvedCategories(() => props.categories, theme);

const chartOption = computed(() =>
  buildBarChartOption({
    ...baseInput.value,
    data: props.data,
    index: props.index,
    categories: resolvedCategories.value,
    stacked: props.stacked,
    horizontal: props.horizontal,
    showGrid: props.showGrid,
    showLabels: props.showLabels,
  }),
);
</script>

<template>
  <ChartFrame
    name="bar-chart"
    :title="title"
    :loading="loading"
    :empty="data.length === 0"
    :option="chartOption"
    :class="props.class"
  />
</template>
