<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';

const { align = 'inline-start', class: className } = defineProps<{
  align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end';
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <span
    data-slot="input-group-addon"
    :data-align="align"
    :class="
      cn(
        'flex cursor-text items-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-disabled/input-group:opacity-50 [&>button]:cursor-pointer [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*=\'size-\'])]:size-4',
        {
          'inline-start': 'order-first pl-3 has-[>button]:pl-1.5',
          'inline-end': 'order-last pr-3 has-[>button]:pr-1.5',
          'block-start': 'order-first w-full px-3 pt-2.5',
          'block-end': 'order-last w-full px-3 pb-2.5',
        }[align],
        className,
      )
    "
  >
    <slot />
  </span>
</template>
