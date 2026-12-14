<script setup lang="ts" generic="Row extends ChartRow">
import type { ChartCategory } from './cartesian';
import type { ChartRow } from './chartBase';
import type { ChartCurve } from './lineSeries';
import type { ChartBaseProps } from './useChartBase';

import { computed } from 'vue';

import { buildLineChartOption } from './buildLineChartOption';
import ChartFrame from './ChartFrame.vue';
import { CHART_BASE_DEFAULTS, useChartBase } from './useChartBase';
import { useResolvedCategories } from './useChartTheme';

/**
 * Plots one line per entry in `categories` against the `index` column of each
 * row in `data`. `title` labels the chart for screen readers; it is not shown.
 * A `null` or missing value leaves a gap; the tooltip shows it as "—". Point
 * markers show on hover, or on every point with `dots`. `valueFormat` formats
 * the tooltip values, and the value axis shows the same style in compact
 * notation.
 */
const props = withDefaults(
  defineProps<
    ChartBaseProps & {
      data: Array<Row>;
      index: keyof Row & string;
      categories: Array<ChartCategory<Row>>;
      curve?: ChartCurve;
      dots?: boolean;
      showGrid?: boolean;
    }
  >(),
  {
    ...CHART_BASE_DEFAULTS,
    curve: 'smooth',
    dots: false,
    showGrid: true,
  },
);

const { theme, baseInput } = useChartBase(props);
const resolvedCategories = useResolvedCategories(() => props.categories, theme);

const chartOption = computed(() =>
  buildLineChartOption({
    ...baseInput.value,
    data: props.data,
    index: props.index,
    categories: resolvedCategories.value,
    curve: props.curve,
    dots: props.dots,
    showGrid: props.showGrid,
  }),
);
</script>

<template>
  <ChartFrame
    name="line-chart"
    :title="title"
    :loading="loading"
    :empty="data.length === 0"
    :option="chartOption"
    :class="props.class"
  />
</template>
