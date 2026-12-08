<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Minus, TrendingDown, TrendingUp } from '@lucide/vue';
import { cn } from 'cn';
import { computed } from 'vue';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * `trend` is a fractional change (0.125 shows as +12.5%). Set `lowerIsBetter`
 * when a decrease is the good outcome, such as response time or churn.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    value: number;
    format?: Intl.NumberFormatOptions;
    locale?: string;
    description?: string;
    trend?: number;
    trendLabel?: string;
    lowerIsBetter?: boolean;
    loading?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    format: () => ({}),
    locale: 'en-US',
    description: undefined,
    trend: undefined,
    trendLabel: undefined,
    lowerIsBetter: false,
    loading: false,
  },
);

const formattedValue = computed(() =>
  new Intl.NumberFormat(props.locale, props.format).format(props.value),
);

const formattedTrend = computed(() =>
  props.trend === undefined
    ? undefined
    : new Intl.NumberFormat(props.locale, {
        style: 'percent',
        maximumFractionDigits: 1,
        signDisplay: 'exceptZero',
      }).format(props.trend),
);

const trendDirection = computed(() => {
  if (props.trend === undefined || props.trend === 0) {
    return 'flat';
  }

  return props.trend > 0 ? 'up' : 'down';
});

const trendSentiment = computed(() => {
  if (trendDirection.value === 'flat') {
    return 'neutral';
  }

  const isIncrease = trendDirection.value === 'up';

  return isIncrease !== props.lowerIsBetter ? 'positive' : 'negative';
});

const trendIcon = computed(
  () =>
    ({ up: TrendingUp, down: TrendingDown, flat: Minus })[trendDirection.value],
);
</script>

<template>
  <Card
    data-slot="scorecard"
    :aria-busy="loading || undefined"
    :class="cn('gap-2 px-6', props.class)"
  >
    <dl class="flex flex-col gap-2">
      <dt
        data-slot="scorecard-title"
        class="text-sm font-medium text-muted-foreground"
      >
        {{ title }}
      </dt>
      <dd
        data-slot="scorecard-value"
        class="text-3xl font-semibold tracking-tight tabular-nums"
      >
        <template v-if="loading">
          <Skeleton class="h-9 w-32" />
          <span class="sr-only">Loading</span>
        </template>
        <template v-else>{{ formattedValue }}</template>
      </dd>
    </dl>

    <Skeleton v-if="loading && formattedTrend" class="h-4 w-24" />
    <p
      v-else-if="formattedTrend"
      data-slot="scorecard-trend"
      :data-direction="trendDirection"
      :data-sentiment="trendSentiment"
      class="flex items-center gap-1 text-sm text-muted-foreground"
    >
      <span
        :class="
          cn(
            'inline-flex items-center gap-1 font-medium tabular-nums',
            trendSentiment === 'positive' && 'text-success',
            trendSentiment === 'negative' && 'text-destructive-foreground',
          )
        "
      >
        <component :is="trendIcon" class="size-4" aria-hidden="true" />
        {{ formattedTrend }}
      </span>
      <span v-if="trendLabel">&#32;{{ trendLabel }}</span>
    </p>

    <p
      v-if="description"
      data-slot="scorecard-description"
      class="text-sm text-muted-foreground"
    >
      {{ description }}
    </p>
  </Card>
</template>
