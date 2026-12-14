<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import {
  SegmentedControl,
  SegmentedControlIndicator,
} from '@ui-sdk/vue/segmented-control';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
  followHover?: boolean;
}>();
</script>

<template>
  <SegmentedControl
    :class="
      cn(
        'relative inline-flex w-fit max-w-full items-center rounded-lg bg-muted p-[3px] text-muted-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:*:flex-none data-[orientation=vertical]:*:justify-start',
        props.class,
      )
    "
  >
    <template #default="slotProps">
      <SegmentedControlIndicator
        :follow-hover="props.followHover"
        class="absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-md border border-transparent bg-background shadow-sm transition-[top,left,width,height] duration-200 not-data-visible:opacity-0 data-[activation-direction=none]:transition-none motion-reduce:transition-none dark:border-input dark:bg-input/30"
      />
      <slot v-bind="slotProps" />
    </template>
  </SegmentedControl>
</template>
