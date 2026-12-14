<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PopoverTitle } from '@ui-sdk/vue/popover';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <PopoverTitle :class="cn('leading-none font-medium', props.class)">
    <slot />
  </PopoverTitle>
</template>
