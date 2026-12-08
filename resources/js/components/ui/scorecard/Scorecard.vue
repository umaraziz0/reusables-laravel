<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Card } from '@/components/ui/card';

const props = withDefaults(
  defineProps<{
    title: string;
    value: number;
    format?: Intl.NumberFormatOptions;
    locale?: string;
    class?: HTMLAttributes['class'];
  }>(),
  {
    format: () => ({}),
    locale: 'en-US',
  },
);

const formattedValue = computed(() =>
  new Intl.NumberFormat(props.locale, props.format).format(props.value),
);
</script>

<template>
  <Card data-slot="scorecard" :class="cn('gap-2 px-6', props.class)">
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
        {{ formattedValue }}
      </dd>
    </dl>
  </Card>
</template>
