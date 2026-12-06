<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { TooltipArrow, TooltipContent } from '@ui-sdk/vue/tooltip';

import { cn } from '@/lib/utils';

const props = withDefaults(
  defineProps<{ sideOffset?: number; class?: HTMLAttributes['class'] }>(),
  {
    sideOffset: 4,
  },
);

// The gap is measured from the arrow, which is 10px tall.
const ARROW_SIZE = 10;
</script>

<template>
  <TooltipContent
    :side-offset="sideOffset + ARROW_SIZE"
    :class="
      cn(
        'z-50 w-fit origin-(--transform-origin) animate-in rounded-md bg-foreground px-3 py-1.5 text-xs text-balance text-background fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95',
        props.class,
      )
    "
  >
    <slot />

    <TooltipArrow
      class="z-50 size-2.5 rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-0 data-[side=bottom]:-translate-y-[calc(50%_-_2px)] data-[side=left]:right-0 data-[side=left]:translate-x-[calc(50%_-_2px)] data-[side=right]:left-0 data-[side=right]:-translate-x-[calc(50%_-_2px)] data-[side=top]:bottom-0 data-[side=top]:translate-y-[calc(50%_-_2px)]"
    />
  </TooltipContent>
</template>
