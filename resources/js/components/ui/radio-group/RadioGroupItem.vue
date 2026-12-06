<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CircleIcon } from '@lucide/vue';
import { Radio, RadioIndicator } from '@ui-sdk/vue/radio';
import { cn } from 'cn';

const props = defineProps<{
  value: string | number;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <Radio
    data-slot="radio-group-item"
    :value="String(value)"
    :class="
      cn(
        'relative aspect-square size-4 shrink-0 rounded-full border border-input text-primary shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:ring-destructive/40 data-disabled:cursor-not-allowed data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <RadioIndicator
      data-slot="radio-group-indicator"
      class="absolute inset-0 flex items-center justify-center"
    >
      <slot>
        <CircleIcon class="size-2 fill-primary" />
      </slot>
    </RadioIndicator>
  </Radio>
</template>
