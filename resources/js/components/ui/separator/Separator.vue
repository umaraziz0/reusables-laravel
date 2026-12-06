<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Separator } from '@ui-sdk/vue/separator';

import { cn } from '@/lib/utils';

const props = withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    orientation: 'horizontal',
    decorative: true,
  },
);
</script>

<template>
  <Separator
    :orientation="orientation"
    :decorative="decorative"
    :class="
      cn(
        'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
        props.class,
      )
    "
  />
</template>
