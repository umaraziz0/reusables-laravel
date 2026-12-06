<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { X } from '@lucide/vue';
import { DialogClose, DialogContent } from '@ui-sdk/vue/dialog';

import { cn } from '@/lib/utils';

import DialogOverlay from './DialogOverlay.vue';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{ class?: HTMLAttributes['class']; showCloseButton?: boolean }>(),
  {
    showCloseButton: true,
  },
);
</script>

<template>
  <DialogOverlay />
  <DialogContent
    v-bind="$attrs"
    :class="
      cn(
        'fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 sm:max-w-lg data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95',
        props.class,
      )
    "
  >
    <slot />

    <DialogClose
      v-if="showCloseButton"
      class="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none data-open:bg-accent data-open:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
    >
      <X />
      <span class="sr-only">Close</span>
    </DialogClose>
  </DialogContent>
</template>
