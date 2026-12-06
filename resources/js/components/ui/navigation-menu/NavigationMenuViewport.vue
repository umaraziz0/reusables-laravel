<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NavigationMenuViewport } from '@ui-sdk/vue/navigation-menu';

import { cn } from '@/lib/utils';

const props = withDefaults(
  defineProps<{
    sideOffset?: number;
    class?: HTMLAttributes['class'];
  }>(),
  {
    sideOffset: 6,
  },
);
</script>

<template>
  <NavigationMenuViewport
    :side-offset="sideOffset"
    :class="
      cn(
        'z-50 h-(--viewport-height) w-(--viewport-width) origin-(--transform-origin) overflow-hidden rounded-md border bg-popover text-popover-foreground shadow data-open:animate-in data-open:zoom-in-90 data-closed:animate-out data-closed:fill-mode-forwards data-closed:zoom-out-95',
        props.class,
      )
    "
  />
</template>
