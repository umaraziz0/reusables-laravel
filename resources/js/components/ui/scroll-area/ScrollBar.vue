<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ScrollAreaScrollbar, ScrollAreaThumb } from '@ui-sdk/vue/scroll-area';
import { cn } from 'cn';

const props = withDefaults(
  defineProps<{
    orientation?: 'vertical' | 'horizontal';
    class?: HTMLAttributes['class'];
  }>(),
  {
    orientation: 'vertical',
  },
);
</script>

<template>
  <ScrollAreaScrollbar
    :orientation="orientation"
    :class="
      cn(
        'z-10 flex touch-none p-px opacity-0 transition-opacity duration-150 select-none data-visible:opacity-100 data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:border-t data-[orientation=horizontal]:border-t-transparent data-[orientation=vertical]:w-2.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:border-l data-[orientation=vertical]:border-l-transparent motion-reduce:transition-none',
        props.class,
      )
    "
  >
    <ScrollAreaThumb
      class="relative rounded-full bg-foreground/15 transition-colors hover:bg-muted-foreground/40 data-dragging:bg-muted-foreground/60"
    />
  </ScrollAreaScrollbar>
</template>
