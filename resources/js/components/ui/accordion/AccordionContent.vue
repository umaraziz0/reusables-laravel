<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { AccordionPanel } from '@ui-sdk/vue/accordion';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <AccordionPanel
    data-slot="accordion-content"
    class="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
  >
    <div :class="cn('pt-0 pb-4', props.class)">
      <slot />
    </div>
  </AccordionPanel>
</template>
