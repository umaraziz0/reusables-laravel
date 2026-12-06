<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { MenuGroupLabel } from '@ui-sdk/vue/menu';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
  inset?: boolean;
}>();
</script>

<template>
  <MenuGroupLabel
    :data-inset="inset ? '' : undefined"
    :class="
      cn('px-2 py-1.5 text-sm font-medium data-[inset]:pl-8', props.class)
    "
  >
    <slot />
  </MenuGroupLabel>
</template>
