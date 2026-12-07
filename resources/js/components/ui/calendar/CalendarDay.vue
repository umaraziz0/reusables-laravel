<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CalendarDay } from '@ui-sdk/vue/calendar';
import { cn } from 'cn';

const props = defineProps<{
  /** Its ISO date. */
  value: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <CalendarDay
    :value="value"
    :class="
      cn(
        'size-8 cursor-default rounded-md p-0 text-center text-sm outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'data-today:bg-accent data-today:font-medium data-today:text-accent-foreground',
        'data-outside:text-muted-foreground',
        'data-unavailable:text-muted-foreground data-unavailable:line-through',
        'data-preview:rounded-none data-preview:bg-accent data-preview:text-accent-foreground',
        'data-range-middle:rounded-none data-range-middle:bg-accent data-range-middle:text-accent-foreground',
        'data-selected:not-data-range-middle:bg-primary data-selected:not-data-range-middle:text-primary-foreground',
        'data-range-end:rounded-r-md data-range-start:rounded-l-md',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </CalendarDay>
</template>
