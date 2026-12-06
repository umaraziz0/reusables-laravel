<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FieldLabel } from '@ui-sdk/vue/field';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FieldLabel
    :class="
      cn(
        'flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none data-disabled:cursor-not-allowed data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </FieldLabel>
</template>
