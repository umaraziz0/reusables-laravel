<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CalendarWeekday } from '@ui-sdk/vue/calendar';
import { cn } from 'cn';

const props = defineProps<{
  /** The column, from 0. */
  index: number;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <CalendarWeekday
    :index="index"
    :class="
      cn(
        'size-8 pb-1 text-[0.8rem] font-normal text-muted-foreground',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </CalendarWeekday>
</template>
