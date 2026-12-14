<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PopoverDescription } from '@ui-sdk/vue/popover';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <PopoverDescription :class="cn('text-muted-foreground', props.class)">
    <slot />
  </PopoverDescription>
</template>
