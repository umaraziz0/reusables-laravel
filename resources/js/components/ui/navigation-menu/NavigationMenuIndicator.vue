<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NavigationMenuIndicator } from '@ui-sdk/vue/navigation-menu';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NavigationMenuIndicator
    :class="
      cn(
        'absolute top-[calc(var(--active-item-top)_+_var(--active-item-height))] left-(--active-item-left) z-[1] flex h-1.5 w-(--active-item-width) items-end justify-center overflow-hidden not-data-visible:opacity-0 data-visible:animate-in data-visible:fade-in',
        props.class,
      )
    "
  >
    <div
      class="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border shadow-md"
    />
  </NavigationMenuIndicator>
</template>
