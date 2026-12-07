<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { DatePickerContent } from '@ui-sdk/vue/date-picker';
import { cn } from 'cn';

import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from '@/components/ui/calendar';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** How many month grids to render. Match the root's `months`. */
    months?: number;
    sideOffset?: number;
    class?: HTMLAttributes['class'];
  }>(),
  {
    months: 1,
    sideOffset: 4,
  },
);
</script>

<template>
  <DatePickerContent
    v-bind="$attrs"
    :side-offset="sideOffset"
    :class="
      cn(
        'z-50 flex max-h-(--available-height) w-max max-w-(--available-width) origin-(--transform-origin) flex-col gap-3 overflow-y-auto rounded-md border bg-popover p-3 text-popover-foreground shadow-md',
        'data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        'data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:items-center data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[max(--spacing(3),env(safe-area-inset-bottom))]',
        props.class,
      )
    "
  >
    <slot name="header">
      <div class="flex w-full items-center gap-1">
        <CalendarPrevious />
        <CalendarHeading />
        <CalendarNext />
      </div>
    </slot>

    <div class="flex flex-col gap-4 sm:flex-row">
      <CalendarGrid v-for="offset in months" :key="offset" :offset="offset - 1">
        <CalendarWeekdays v-slot="{ index }">
          <CalendarWeekday :index="index" />
        </CalendarWeekdays>
        <CalendarWeeks v-slot="{ cell }">
          <CalendarDay :value="cell.date" />
        </CalendarWeeks>
      </CalendarGrid>
    </div>

    <slot />
  </DatePickerContent>
</template>
