<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PopoverShortcut } from '@ui-sdk/vue/popover';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <PopoverShortcut
    :class="
      cn('ml-auto text-xs tracking-widest text-muted-foreground', props.class)
    "
  >
    <slot />
  </PopoverShortcut>
</template>
