<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ChevronRight } from '@lucide/vue';
import { MenuSubTrigger } from '@ui-sdk/vue/menu';

import { cn } from '@/lib/utils';

const props = defineProps<{
  class?: HTMLAttributes['class'];
  inset?: boolean;
}>();
</script>

<template>
  <MenuSubTrigger
    :data-inset="inset ? '' : undefined"
    :class="
      cn(
        'relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[inset]:pl-8 data-open:bg-accent data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4 [&_svg:not([class*=\'text-\'])]:text-muted-foreground data-[variant=destructive]:*:[svg]:!text-destructive',
        props.class,
      )
    "
  >
    <slot />
    <ChevronRight class="ml-auto size-4" />
  </MenuSubTrigger>
</template>
