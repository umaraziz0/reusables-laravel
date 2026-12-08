<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FieldLegend } from '@ui-sdk/vue/field';
import { cn } from 'cn';

const props = defineProps<{
  variant?: 'legend' | 'label';
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <FieldLegend
    :data-variant="variant"
    :class="
      cn(
        'mb-3 font-medium data-disabled:opacity-50 data-[variant=label]:text-sm data-[variant=legend]:text-base',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </FieldLegend>
</template>
