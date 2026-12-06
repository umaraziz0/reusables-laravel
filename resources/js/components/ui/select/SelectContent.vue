<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { SelectContent, SelectList } from '@ui-sdk/vue/select';

import { cn } from '@/lib/utils';

import { SelectScrollDownButton, SelectScrollUpButton } from '.';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    sideOffset?: number;
    class?: HTMLAttributes['class'];
  }>(),
  {
    sideOffset: 4,
  },
);
</script>

<template>
  <SelectContent
    v-bind="$attrs"
    :side-offset="sideOffset"
    :class="
      cn(
        'relative z-50 flex max-h-(--available-height) min-w-[max(8rem,var(--anchor-width))] origin-(--transform-origin) flex-col overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95',
        props.class,
      )
    "
  >
    <SelectScrollUpButton />
    <SelectList class="scroll-my-1 overflow-x-hidden overflow-y-auto p-1">
      <slot />
    </SelectList>
    <SelectScrollDownButton />
  </SelectContent>
</template>
