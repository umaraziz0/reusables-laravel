<script setup lang="ts">
import type { SheetSide } from '.';
import type { HTMLAttributes } from 'vue';

import { X } from '@lucide/vue';
import { DrawerClose, DrawerContent } from '@ui-sdk/vue/drawer';
import { inject, ref } from 'vue';

import { cn } from '@/lib/utils';

import { SheetSideKey } from '.';
import SheetOverlay from './SheetOverlay.vue';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{ class?: HTMLAttributes['class'] }>();

const side = inject(SheetSideKey, ref<SheetSide>('right'));
</script>

<template>
  <SheetOverlay />
  <DrawerContent
    v-bind="$attrs"
    :class="
      cn(
        'flex flex-col gap-4 bg-background shadow-lg',
        side === 'right' && 'h-full w-3/4 border-l sm:max-w-sm',
        side === 'left' && 'h-full w-3/4 border-r sm:max-w-sm',
        side === 'top' && 'h-auto w-full border-b',
        side === 'bottom' && 'h-auto w-full border-t',
        props.class,
      )
    "
  >
    <slot />

    <DrawerClose
      class="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none data-open:bg-secondary"
    >
      <X class="size-4" />
      <span class="sr-only">Close</span>
    </DrawerClose>
  </DrawerContent>
</template>
