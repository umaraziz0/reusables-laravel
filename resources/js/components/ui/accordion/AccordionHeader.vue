<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { AccordionHeader } from '@ui-sdk/vue/accordion';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <AccordionHeader :class="cn('flex', props.class)">
    <slot />
  </AccordionHeader>
</template>
