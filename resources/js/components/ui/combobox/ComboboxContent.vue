<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ComboboxContent } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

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
  <ComboboxContent
    data-slot="combobox-content"
    :side-offset="sideOffset"
    :class="
      cn(
        'z-50 flex w-(--anchor-width) flex-col overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md outline-none [--list-height:var(--available-height)] data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </ComboboxContent>
</template>
