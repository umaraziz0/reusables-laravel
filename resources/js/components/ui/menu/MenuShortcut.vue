<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { MenuShortcut } from '@ui-sdk/vue/menu';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <MenuShortcut
    :class="
      cn('ml-auto text-xs tracking-widest text-muted-foreground', props.class)
    "
  >
    <slot />
  </MenuShortcut>
</template>
