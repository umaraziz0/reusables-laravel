<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ScrollAreaScrollToEnd } from '@ui-sdk/vue/scroll-area';
import { cn } from 'cn';

import { buttonVariants } from '@/components/ui/button';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <ScrollAreaScrollToEnd
    :class="
      cn(
        buttonVariants({ variant: 'outline', size: 'sm' }),
        'absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full shadow-md transition-[opacity,translate] duration-150 not-data-visible:pointer-events-none not-data-visible:translate-y-1 not-data-visible:opacity-0 motion-reduce:transition-none',
        props.class,
      )
    "
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </ScrollAreaScrollToEnd>
</template>
