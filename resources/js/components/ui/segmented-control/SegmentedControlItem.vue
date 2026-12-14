<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { SegmentedControlItem } from '@ui-sdk/vue/segmented-control';
import { cn } from 'cn';

const props = defineProps<{
  value: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <SegmentedControlItem
    :value="value"
    :class="
      cn(
        `relative z-10 inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-foreground/60 transition-[color,box-shadow] outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:text-foreground/60 data-readonly:cursor-default dark:text-muted-foreground dark:data-checked:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
        props.class,
      )
    "
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </SegmentedControlItem>
</template>
