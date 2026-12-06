<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { AccordionItem } from '@ui-sdk/vue/accordion';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <AccordionItem
    data-slot="accordion-item"
    :class="cn('border-b last:border-b-0', props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </AccordionItem>
</template>
