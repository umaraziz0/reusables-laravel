<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PopoverArrow, PopoverContent } from '@ui-sdk/vue/popover';
import { cn } from 'cn';
import { computed, useSlots } from 'vue';

const props = withDefaults(
  defineProps<{
    sideOffset?: number;
    arrow?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    sideOffset: 4,
    arrow: false,
  },
);

const slots = useSlots();

const namedSlots = computed(() =>
  Object.keys(slots).filter((name) => name !== 'default'),
);

// The gap is measured from the arrow's tip, which sits about 7px past the border.
const ARROW_DEPTH = 7;
</script>

<template>
  <PopoverContent
    :side-offset="arrow ? sideOffset + ARROW_DEPTH : sideOffset"
    :class="
      cn(
        'z-50 grid w-72 origin-(--transform-origin) gap-4 rounded-md border bg-popover p-4 text-sm text-popover-foreground shadow-md outline-hidden data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        props.class,
      )
    "
  >
    <template v-for="name in namedSlots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>

    <template #default="slotProps">
      <slot v-bind="slotProps ?? {}" />

      <PopoverArrow
        v-if="arrow"
        class="size-2.5 rotate-45 border-popover bg-popover data-[side=bottom]:-top-[5.5px] data-[side=bottom]:border-t data-[side=bottom]:border-l data-[side=bottom]:border-t-border data-[side=bottom]:border-l-border data-[side=left]:-right-[5.5px] data-[side=left]:border-t data-[side=left]:border-r data-[side=left]:border-t-border data-[side=left]:border-r-border data-[side=right]:-left-[5.5px] data-[side=right]:border-b data-[side=right]:border-l data-[side=right]:border-b-border data-[side=right]:border-l-border data-[side=top]:-bottom-[5.5px] data-[side=top]:border-r data-[side=top]:border-b data-[side=top]:border-r-border data-[side=top]:border-b-border"
      />
    </template>
  </PopoverContent>
</template>
