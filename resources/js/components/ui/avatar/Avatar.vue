<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Avatar as AvatarRoot } from '@ui-sdk/vue/avatar';

import { cn } from '@/lib/utils';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <AvatarRoot
    :class="
      cn(
        'relative flex size-8 shrink-0 overflow-hidden rounded-full',
        props.class,
      )
    "
  >
    <slot />
  </AvatarRoot>
</template>
