<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { AvatarFallback } from '@ui-sdk/vue/avatar';

import { cn } from '@/lib/utils';

const props = defineProps<{
  delay?: number;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <AvatarFallback
    :delay="delay"
    :class="
      cn(
        'flex size-full items-center justify-center rounded-full bg-muted',
        props.class,
      )
    "
  >
    <slot />
  </AvatarFallback>
</template>
